import { z } from 'zod';

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
  preferredTheme: z.enum(['light', 'dark']).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  preferredTheme: z.enum(['light', 'dark']).optional(),
});

const educationItemSchema = z.object({
  _id: z.string().optional(),
  institution: z.string().trim().min(1, 'Institution is required').max(150),
  degree: z.string().trim().min(1, 'Degree is required').max(150),
  fieldOfStudy: z.string().trim().max(150).optional().default(''),
  startDate: z.string().trim().max(30).optional().default(''),
  endDate: z.string().trim().max(30).optional().default(''),
  gpaOrGrade: z.string().trim().max(50).optional().default(''),
  description: z.string().trim().max(1000).optional().default(''),
});

const projectItemSchema = z.object({
  _id: z.string().optional(),
  title: z.string().trim().min(1, 'Project title is required').max(150),
  role: z.string().trim().max(100).optional().default(''),
  technologies: z.array(z.string().trim().max(50)).optional().default([]),
  startDate: z.string().trim().max(30).optional().default(''),
  endDate: z.string().trim().max(30).optional().default(''),
  description: z.string().trim().max(2000).optional().default(''),
  url: z.string().trim().max(300).optional().default(''),
});

const experienceItemSchema = z.object({
  _id: z.string().optional(),
  jobTitle: z.string().trim().min(1, 'Job title is required').max(150),
  company: z.string().trim().min(1, 'Company is required').max(150),
  location: z.string().trim().max(120).optional().default(''),
  startDate: z.string().trim().max(30).optional().default(''),
  endDate: z.string().trim().max(30).optional().default(''),
  isCurrent: z.boolean().optional().default(false),
  description: z.string().trim().max(2500).optional().default(''),
});

const certificationItemSchema = z.object({
  _id: z.string().optional(),
  name: z.string().trim().min(1, 'Certification name is required').max(180),
  issuer: z.string().trim().max(150).optional().default(''),
  issueDate: z.string().trim().max(30).optional().default(''),
  credentialId: z.string().trim().max(100).optional().default(''),
});

export const cvPayloadSchema = z.object({
  title: z.string().trim().min(1, 'CV title is required').max(120).optional().default('Untitled CV'),
  personalInfo: z
    .object({
      fullName: z.string().trim().max(120).optional().default(''),
      email: z.string().trim().max(150).optional().default(''),
      phone: z.string().trim().max(40).optional().default(''),
      location: z.string().trim().max(120).optional().default(''),
      linkedin: z.string().trim().max(250).optional().default(''),
      github: z.string().trim().max(250).optional().default(''),
      portfolio: z.string().trim().max(250).optional().default(''),
    })
    .optional()
    .default({}),
  summary: z.string().trim().max(2000).optional().default(''),
  education: z.array(educationItemSchema).optional().default([]),
  skills: z.array(z.string().trim().min(1).max(60)).optional().default([]),
  projects: z.array(projectItemSchema).optional().default([]),
  experience: z.array(experienceItemSchema).optional().default([]),
  certifications: z.array(certificationItemSchema).optional().default([]),
});

export const atsCheckSchema = z.object({
  cvId: z.string().optional(),
  cvData: cvPayloadSchema.optional(),
});

export const jobMatchSchema = z.object({
  jobDescription: z
    .string()
    .trim()
    .min(20, 'Please paste a job advertisement of at least 20 characters')
    .max(15000, 'Job description is too long'),
  cvId: z.string().optional(),
  cvData: cvPayloadSchema.optional(),
});

export const aiSuggestSchema = z.object({
  fieldType: z.enum(['summary', 'project', 'experience']),
  text: z
    .string()
    .trim()
    .min(10, 'Please enter at least 10 characters before requesting an AI suggestion')
    .max(2500),
  contextLabel: z.string().trim().max(150).optional().default(''),
});
