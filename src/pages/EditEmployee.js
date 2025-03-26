import EmployeeForm from "../components/EmployeeForm";
import { useEffect, useState } from "react";
import { updateEmployee, getEmployees } from "../services/api";
import { useParams, useNavigate } from "react-router-dom";
import '../styles.css';

function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);

  useEffect(() => {
      async function fetchEmployee() {
          const data = await getEmployees();
          const emp = data.find(emp => emp.id.toString() === id);
          if (emp) setEmployee(emp);
      }
      fetchEmployee();
  }, [id]);

  const handleSubmit = async (data) => {
      await updateEmployee(id, data);
      navigate('/');
  };

  return (
      <div className="container">
          <h2>Edit Employee</h2>
          {employee ? <EmployeeForm onSubmit={handleSubmit} initialData={employee} /> : <p>Loading...</p>}
      </div>
  );
}

export default EditEmployee;
