import EmployeeForm from "../components/EmployeeForm";
import { addEmployee } from "../services/api";
import { useNavigate } from "react-router-dom";

import '../styles.css';

function AddEmployee() {
    const navigate = useNavigate();

    const handleSubmit = async (data) => {
        try {
            const response = await addEmployee(data);
            if (response) {
                alert("Employee added successfully!");
                navigate('/');
            }
        } catch (error) {
            console.error("Error adding employee:", error);
            alert("Failed to add employee. Please try again.");
        }
    };

    return (
        <div className="container">
            <h2>Add Employee</h2>
            <EmployeeForm onSubmit={handleSubmit} />
        </div>
    );
}

export default AddEmployee;

