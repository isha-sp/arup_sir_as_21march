import axios from 'axios';

const BASE_URL = 'https://jsonplaceholder.typicode.com/users';

export async function getEmployees() {
    try {
        const response = await axios.get(BASE_URL);
        return response.data;
    } catch (error) {
        console.error('Error fetching employees:', error);
        return [];
    }
}

export async function deleteEmployee(id) {
    try {
        await axios.delete(`${BASE_URL}/${id}`);
        return true;
    } catch (error) {
        console.error('Error deleting employee:', error);
        return false;
    }
}

export async function addEmployee(data) {
    try {
        const response = await axios.post(BASE_URL, data);
        return response.data;
    } catch (error) {
        console.error('Error adding employee:', error);
        return null;
    }
}

export async function updateEmployee(id, data) {
    try {
        const response = await axios.put(`${BASE_URL}/${id}`, data);
        return response.data;
    } catch (error) {
        console.error('Error updating employee:', error);
        return null;
    }
}
