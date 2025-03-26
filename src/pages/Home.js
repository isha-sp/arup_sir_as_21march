import { useState, useEffect } from "react";
import { getEmployees, deleteEmployee } from "../services/api";
import { Link } from "react-router-dom";
import '../styles.css';

function Home() {
    const [employees, setEmployees] = useState([]);

    useEffect(() => {
        loadEmployees();
    }, []);

    async function loadEmployees() {
        const data = await getEmployees();
        setEmployees(data);
    }

    async function handleDelete(id) {
        await deleteEmployee(id);
        loadEmployees();
    }

    return (
        <div className="container">
            <h2>Employee List</h2>
            <Link to="/add" className="add-btn">Add Employee</Link>
            <table className="employee-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {employees.map(emp => (
                        <tr key={emp.id}>
                            <td>{emp.name}</td>
                            <td>{emp.email}</td>
                            <td>{emp.phone}</td>
                            <td className="button-group">
                                <Link to={`/view/${emp.id}`} className="view-btn">View</Link>
                                <Link to={`/edit/${emp.id}`} className="update-btn">Update</Link>
                                <button onClick={() => handleDelete(emp.id)} className="delete-btn">Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default Home;
