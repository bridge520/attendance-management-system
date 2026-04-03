import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';

export const getDepartments = async (_req: Request, res: Response) => {
  try {
    const deps = await prisma.department.findMany({ orderBy: { name: 'asc' } });
    res.json(deps);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch departments' });
  }
};

export const createDepartment = async (req: Request, res: Response) => {
  const { name } = req.body;
  try {
    const dep = await prisma.department.create({ data: { name } });
    res.status(201).json(dep);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create department' });
  }
};

export const updateDepartment = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name } = req.body;
  try {
    const dep = await prisma.department.update({ where: { id }, data: { name } });
    res.json(dep);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update department' });
  }
};

export const deleteDepartment = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await prisma.department.delete({ where: { id } });
    res.json({ message: 'Department deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete department' });
  }
};
