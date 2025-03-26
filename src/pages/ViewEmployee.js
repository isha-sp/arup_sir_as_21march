import { useEffect, useState } from "react";
import { getEmployees } from "../services/api";
import { useParams } from "react-router-dom";

function ViewEmployee() {
    const { id } = useParams();
    const [employee, setEmployee] = useState(null);

    useEffect(() => {
        async function fetchEmployee() {
            const data = await getEmployees();
            const emp = data.find(emp => emp.id.toString() === id);
            setEmployee(emp);
        }
        fetchEmployee();
    }, [id]);

    return (
        <div className="container">
            {employee ? (
                <div className="employee-details">
                    <h2>{employee.name}</h2>
                    <p><strong>Email:</strong> {employee.email}</p>
                    <p><strong>Phone:</strong> {employee.phone}</p>
                    <p><strong>Department:</strong> {employee.department || "N/A"}</p>
                    <p><strong>Designation:</strong> {employee.designation || "N/A"}</p>
                    
                    <p><strong>Address:</strong> 
                        {employee.address 
                            ? `${employee.address.street}, ${employee.address.suite}, ${employee.address.city}, ${employee.address.zipcode}`
                            : "N/A"}
                    </p>

                    <p><strong>Joining Date:</strong> {employee.joiningDate || "N/A"}</p>
                    <p><strong>Salary:</strong> ${employee.salary || "N/A"}</p>
                    <p><strong>Status:</strong> {employee.status || "N/A"}</p>
                </div>
            ) : (
                <p>Loading...</p>
            )}
        </div>
    );
}

export default ViewEmployee;
