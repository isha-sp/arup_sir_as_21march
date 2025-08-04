import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import {
  Organization,
  OrganizationDocument,
} from '../organization/schemas/organization.schema';
import { User, UserDocument } from '../users/schemas/users.schema';
import { TempAdmin, TempAdminDocument } from './schemas/temp-admin.schema';
import { sendAdminSetupEmail } from './helpers/email-templates.helper';
import { CreateAdminStep1Dto } from './dto/input/create-admin-step1.dto';
import { CreateAdminStep2Dto } from './dto/input/create-admin-step2.dto';
import { CreateAdminStep3Dto } from './dto/input/create-admin-step3.dto';
import { ApiResponseDto } from '../common/dto/api-response.dto';
import { createSuccessResponse } from '../utils/response.util';
import {
  AdminCreationStep1ResponseDto,
  AdminCreationStep2ResponseDto,
  AdminCreationStep3ResponseDto,
} from './dto/output/create-admin-response.dto';

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    @InjectModel(Organization.name)
    private organizationModel: Model<OrganizationDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(TempAdmin.name)
    private tempAdminModel: Model<TempAdminDocument>,
    private configService: ConfigService,
  ) {}

  // Step 1: Create Organization
  async createOrganizationStep1(
    createAdminStep1Dto: CreateAdminStep1Dto,
  ): Promise<ApiResponseDto<AdminCreationStep1ResponseDto>> {
    try {
      // Check if organization already exists
      const existingOrg = await this.organizationModel.findOne({
        $or: [{ name: createAdminStep1Dto.companyName }],
      });

      if (existingOrg) {
        throw new ConflictException(
          'Organization with this name, email, or code already exists',
        );
      }

      // Create organization
      const organization = new this.organizationModel({
        name: createAdminStep1Dto.companyName,
        address: createAdminStep1Dto.address,
        industry: createAdminStep1Dto.industry,
        country: createAdminStep1Dto.country,
        size: createAdminStep1Dto.size,
        isDeleted: false,
        isDefault: false,
      });

      const savedOrganization = await organization.save();

      return createSuccessResponse<AdminCreationStep1ResponseDto>(
        {
          organizationId: savedOrganization._id.toString(),
          companyName: savedOrganization.name,
          message:
            'Organization created successfully. Please proceed to add admin details.',
        },
        'Organization created successfully',
        AdminCreationStep1ResponseDto,
      );
    } catch (error) {
      this.logger.error('Failed to create organization:', error);
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create organization');
    }
  }

  // Step 2: Create temporary admin and send email
  async createAdminStep2(
    createAdminStep2Dto: CreateAdminStep2Dto,
  ): Promise<ApiResponseDto<AdminCreationStep2ResponseDto>> {
    try {
      // Verify organization exists
      const organization = await this.organizationModel.findById(
        createAdminStep2Dto.organizationId,
      );
      if (!organization) {
        throw new NotFoundException('Organization not found');
      }

      // Check if user already exists
      const existingUser = await this.userModel.findOne({
        email: createAdminStep2Dto.email,
      });
      if (existingUser) {
        throw new ConflictException('User with this email already exists');
      }

      // Check if there's already a pending temp admin for this organization
      const existingTempAdmin = await this.tempAdminModel.findOne({
        organizationId: createAdminStep2Dto.organizationId,
        isCompleted: false,
      });

      if (existingTempAdmin) {
        await this.tempAdminModel.deleteOne({ _id: existingTempAdmin._id });
      }

      // Generate temporary token
      const tempToken = crypto.randomBytes(32).toString('hex');
      const tempTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      // Create temporary admin record
      const tempAdmin = new this.tempAdminModel({
        organizationId: new Types.ObjectId(createAdminStep2Dto.organizationId),
        firstName: createAdminStep2Dto.firstName,
        lastName: createAdminStep2Dto.lastName,
        email: createAdminStep2Dto.email,
        phoneNumber: createAdminStep2Dto.phoneNumber,
        designation: createAdminStep2Dto.designation,
        tempToken,
        tempTokenExpiry,
        isCompleted: false,
      });

      await tempAdmin.save();

      // Send email using existing mail service
      await sendAdminSetupEmail(
        this.configService,
        createAdminStep2Dto.email,
        createAdminStep2Dto.firstName,
        createAdminStep2Dto.lastName,
        organization.name,
        tempToken,
      );

      return createSuccessResponse<AdminCreationStep2ResponseDto>(
        {
          tempToken,
          email: createAdminStep2Dto.email,
          message:
            'Setup instructions sent to email. Please check your inbox to complete account setup.',
        },
        'Admin details saved and email sent successfully',
        AdminCreationStep2ResponseDto,
      );
    } catch (error) {
      this.logger.error('Failed to create temp admin:', error);
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to process admin creation',
      );
    }
  }

  // Step 3: Complete admin account setup
  async completeAdminSetup(
    createAdminStep3Dto: CreateAdminStep3Dto,
  ): Promise<ApiResponseDto<AdminCreationStep3ResponseDto>> {
    try {
      // Find and validate temp admin record
      const tempAdmin = await this.tempAdminModel.findOne({
        tempToken: createAdminStep3Dto.tempToken,
        isCompleted: false,
        tempTokenExpiry: { $gt: new Date() },
      });

      if (!tempAdmin) {
        throw new BadRequestException('Invalid or expired setup token');
      }

      // Check if username already exists
      const existingUsername = await this.userModel.findOne({
        email: createAdminStep3Dto.username, // Assuming username can be used as email lookup too
      });

      if (existingUsername) {
        throw new ConflictException('Username already exists');
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(
        createAdminStep3Dto.password,
        10,
      );

      // Create admin user
      const adminUser = new this.userModel({
        name: `${tempAdmin.firstName} ${tempAdmin.lastName}`,
        email: tempAdmin.email,
        password: hashedPassword,
        role: 'admin',
        organization_id: tempAdmin.organizationId,
        personalDetails: {
          firstName: tempAdmin.firstName,
          lastName: tempAdmin.lastName,
        },
        jobDetails: {
          title: tempAdmin.designation,
        },
      });

      const savedAdmin = await adminUser.save();

      // Mark temp admin as completed
      tempAdmin.isCompleted = true;
      await tempAdmin.save();

      return createSuccessResponse<AdminCreationStep3ResponseDto>(
        {
          adminId: (savedAdmin._id as Types.ObjectId).toString(),
          name: savedAdmin.name,
          email: savedAdmin.email,
          role: savedAdmin.role,
          organizationId: (savedAdmin.organization_id as Types.ObjectId).toString(),
          message:
            'Admin account created successfully. You can now login to the system.',
        },
        'Admin account setup completed successfully',
        AdminCreationStep3ResponseDto,
      );
    } catch (error) {
      this.logger.error('Failed to complete admin setup:', error);
      if (
        error instanceof BadRequestException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to complete admin setup');
    }
  }

  // Helper method to validate temp token (for frontend validation)
  async validateTempToken(
    token: string,
  ): Promise<{ isValid: boolean; email?: string }> {
    try {
      const tempAdmin = await this.tempAdminModel.findOne({
        tempToken: token,
        isCompleted: false,
        tempTokenExpiry: { $gt: new Date() },
      });

      return {
        isValid: !!tempAdmin,
        email: tempAdmin?.email,
      };
    } catch (error) {
      this.logger.error('Failed to validate temp token:', error);
      return { isValid: false };
    }
  }
}