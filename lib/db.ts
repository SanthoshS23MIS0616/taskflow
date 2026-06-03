import { User, Task } from '@/types';

// In-memory store (resets on cold start, persists during session)
// For Vercel: use a real DB like PlanetScale, Supabase, or Upstash Redis
let users: User[] = [
  {
    id: 'demo-user-1',
    email: 'demo@taskflow.app',
    name: 'Demo User',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
    createdAt: new Date().toISOString(),
  }
];

let tasks: Task[] = [
  {
    id: 'task-1',
    userId: 'demo-user-1',
    title: 'Design System Setup',
    description: 'Configure design tokens, color palette, and typography for the project.',
    status: 'done',
    priority: 'high',
    dueDate: new Date(Date.now() - 86400000).toISOString(),
    tags: ['design', 'setup'],
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'task-2',
    userId: 'demo-user-1',
    title: 'API Integration',
    description: 'Connect frontend to backend REST APIs for data fetching and mutations.',
    status: 'in-progress',
    priority: 'high',
    dueDate: new Date(Date.now() + 2 * 86400000).toISOString(),
    tags: ['api', 'backend'],
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'task-3',
    userId: 'demo-user-1',
    title: 'Write Unit Tests',
    description: 'Cover critical business logic with Jest and React Testing Library.',
    status: 'todo',
    priority: 'medium',
    dueDate: new Date(Date.now() + 5 * 86400000).toISOString(),
    tags: ['testing', 'quality'],
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'task-4',
    userId: 'demo-user-1',
    title: 'Deploy to Production',
    description: 'Set up CI/CD pipeline and deploy to Vercel with environment variables.',
    status: 'todo',
    priority: 'low',
    dueDate: new Date(Date.now() + 10 * 86400000).toISOString(),
    tags: ['devops', 'deployment'],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

export const db = {
  users: {
    findByEmail: (email: string) => users.find(u => u.email === email),
    findById: (id: string) => users.find(u => u.id === id),
    create: (user: User) => { users.push(user); return user; },
  },
  tasks: {
    findByUserId: (userId: string) => tasks.filter(t => t.userId === userId),
    findById: (id: string) => tasks.find(t => t.id === id),
    create: (task: Task) => { tasks.push(task); return task; },
    update: (id: string, data: Partial<Task>) => {
      const idx = tasks.findIndex(t => t.id === id);
      if (idx === -1) return null;
      tasks[idx] = { ...tasks[idx], ...data, updatedAt: new Date().toISOString() };
      return tasks[idx];
    },
    delete: (id: string) => {
      const idx = tasks.findIndex(t => t.id === id);
      if (idx === -1) return false;
      tasks.splice(idx, 1);
      return true;
    },
  },
};
