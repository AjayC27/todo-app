import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

export const getTodos = (params) => api.get('/todos', { params });
export const createTodo = (data) => api.post('/todos', data);
export const updateTodo = (id, data) => api.put(`/todos/${id}`, data);
export const toggleTodo = (id) => api.patch(`/todos/${id}/toggle`);
export const deleteTodo = (id) => api.delete(`/todos/${id}`);
export const clearCompleted = () => api.delete('/todos/bulk/completed');

export default api;