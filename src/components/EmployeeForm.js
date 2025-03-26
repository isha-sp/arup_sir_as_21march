import { useState, useEffect } from "react";
import styled from "styled-components";
import { useParams } from "react-router-dom";

const ProfileForm = ({ onSubmit, initialData }) => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    department: "",
    designation: "",
    address: "",
    joiningDate: "",
    salary: "",
    status: "",
    profilePicture: null,
  });

  const [errors, setErrors] = useState({});
  const [preview, setPreview] = useState(null);
  const { id } = useParams();

  // Inserting data when editing
  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
      if (initialData.profilePicture) {
        setPreview(URL.createObjectURL(initialData.profilePicture));
      }
    }
  }, [initialData]);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle file upload & show preview
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFormData({ ...formData, profilePicture: file });
    setPreview(URL.createObjectURL(file));
  };

  // Form validation
  const validateForm = () => {
    let newErrors = {};

    if (formData.fullName.length < 3) newErrors.fullName = "Name must be at least 3 characters.";
    // if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Invalid email format.";
    if (!/^\d{10}$/.test(formData.phoneNumber)) newErrors.phoneNumber = "Phone number must be 10 digits.";
    if (!formData.department) newErrors.department = "Department is required.";
    if (!formData.designation) newErrors.designation = "Designation is required.";
    if (!formData.address || formData.address.length < 10) newErrors.address = "Address must be at least 10 characters.";
    if (!formData.joiningDate) newErrors.joiningDate = "Joining date is required.";
    if (!formData.salary || formData.salary < 1000) newErrors.salary = "Salary must be at least 1000.";
    if (!formData.status) newErrors.status = "Status is required.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form-container">
      <input type="text" name="fullName" placeholder="Full Name" value={formData.fullName} onChange={handleChange} />
      {errors.fullName && <p className="error">{errors.fullName}</p>}

      <input type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleChange} />
      {errors.email && <p className="error">{errors.email}</p>}

      <input type="text" name="phoneNumber" placeholder="Phone Number" value={formData.phoneNumber} onChange={handleChange} />
      {errors.phoneNumber && <p className="error">{errors.phoneNumber}</p>}

      <select name="department" value={formData.department} onChange={handleChange}>
        <option value="">Select Department</option>
        <option value="HR">HR</option>
        <option value="Front End Dev.">Front End Dev.</option>
        <option value="Back End Dev.">Back End Dev.</option>
        <option value="SEO">SEO</option>
        <option value="Business Development">Business Development</option>
      </select>
      {errors.department && <p className="error">{errors.department}</p>}

      <input type="text" name="designation" placeholder="Designation" value={formData.designation} onChange={handleChange} />
      {errors.designation && <p className="error">{errors.designation}</p>}

      <textarea name="address" placeholder="Address" value={formData.address} onChange={handleChange}></textarea>
      {errors.address && <p className="error">{errors.address}</p>}

      <input type="date" name="joiningDate" value={formData.joiningDate} onChange={handleChange} />
      {errors.joiningDate && <p className="error">{errors.joiningDate}</p>}

      <input type="number" name="salary" placeholder="Salary" value={formData.salary} onChange={handleChange} />
      {errors.salary && <p className="error">{errors.salary}</p>}

      <div className="radio-group">
        <label>
          <input type="radio" name="status" value="Active" checked={formData.status === "Active"} onChange={handleChange} />
          Active
        </label>
        <label>
          <input type="radio" name="status" value="Inactive" checked={formData.status === "Inactive"} onChange={handleChange} />
          Inactive
        </label>
      </div>
      {errors.status && <p className="error">{errors.status}</p>}

      <input type="file" accept="image/*" onChange={handleFileChange} />
      {preview && <img src={preview} alt="Profile Preview" className="profile-preview" />}

      <StyledButton type="submit">{id ? "Update" : "Submit"}</StyledButton>
    </form>
  );
};

// Styled Button
const StyledButton = styled.button`
  background: #0056b3;
  color: white;
  padding: 10px;
  border: none;
  cursor: pointer;
  border-radius: 5px;
  &:hover {
    background: #007bff;
  }
`;

export default ProfileForm;
