export const STORAGE_KEY = "cv-form-data";

export const cardEntryVariants = {
  hidden: { opacity: 0, scale: 0.9, y: -10 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: "easeOut",
    },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    height: 0,
    transition: {
      duration: 0.2,
    },
  },
};

export const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

export const shimmerVariants = {
  shimmer: {
    backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "linear",
    },
  },
};

import type { CvRequestData } from "./types";

export const getInitialFormData = (): CvRequestData => ({
  fullName: "",
  title: "",
  summary: "",
  skills: [],
  skillsInput: "",
  experience: [],
  education: [],
  languages: [],
  language: "tr",
  style: "corporate",
  level: "junior",
  targetRole: "",
  extraNotes: "",
});

