import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { prisma } from '../lib/prisma.js';

export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true, seniority: true, employeeNo: true, status: true, departmentId: true, department: { select: { name: true } }, createdAt: true }
    });
    res.json(users);
  } catch (error) {
    console.error('Fetch users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

export const createUser = async (req: Request, res: Response) => {
  const { email, password, name, role, seniority, employeeNo, status, departmentId } = req.body;
  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(400).json({ error: 'Email already exists' });

    // 🔐 加密新密碼
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: role || 'USER',
        seniority: parseInt(seniority) || 0,
        employeeNo: employeeNo || null,
        status: status || 'ACTIVE',
        departmentId: departmentId || null
      }
    });

    res.status(201).json({ id: user.id, email: user.email, name: user.name });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
};

export const updateUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, role, seniority, password, employeeNo, status, departmentId } = req.body;

  try {
    const data: any = {};
    if (name) data.name = name;
    if (role) data.role = role;
    if (seniority !== undefined) data.seniority = parseInt(seniority);
    if (employeeNo !== undefined) data.employeeNo = employeeNo;
    if (status) data.status = status;
    if (departmentId !== undefined) data.departmentId = departmentId;
    
    // 🔐 如果有提供新密碼，則加密後再儲存
    if (password && password.trim() !== '') {
      data.password = await bcrypt.hash(password, 10);
    }

    const user = await prisma.user.update({
      where: { id: id as string },
      data
    });

    res.json({ id: user.id, name: user.name, role: user.role, status: user.status });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
};
