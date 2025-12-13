"use client";

import { UseFormReturn, useFieldArray } from "react-hook-form";
import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { CvFormValues } from "@/lib/validation";

interface Step2SummarySkillsProps {
  form: UseFormReturn<CvFormValues>;
}

export default function Step2SummarySkills({ form }: Step2SummarySkillsProps) {
  const skillsInput = form.watch("skillsInput") || "";
  
  const handleSkillsChange = (value: string) => {
    const skillsArray = value
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    form.setValue("skills", skillsArray, { shouldValidate: true });
  };

  const removeSkill = (index: number) => {
    const currentSkills = form.getValues("skills");
    const newSkills = currentSkills.filter((_, i) => i !== index);
    form.setValue("skills", newSkills, { shouldValidate: true });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2 text-white">Summary & Skills</h2>
        <p className="text-gray-400">
          Add a summary about yourself and your skills
        </p>
      </div>

      <FormField
        control={form.control}
        name="summary"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-white">Summary *</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Write a short summary about yourself (at least 10 characters)..."
                rows={4}
                className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                {...field}
              />
            </FormControl>
            <FormDescription className="text-gray-400">
              A brief professional summary (2-3 sentences)
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="skills"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-white">Skills *</FormLabel>
            <FormControl>
              <Input
                placeholder="e.g. React, TypeScript, Node.js (separate with commas)"
                value={skillsInput}
                onChange={(e) => {
                  const value = e.target.value;
                  form.setValue("skillsInput", value);
                  handleSkillsChange(value);
                }}
                className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
              />
            </FormControl>
            <FormDescription className="text-gray-400">
              Enter your skills separated by commas
            </FormDescription>
            {field.value && field.value.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {field.value.map((skill, idx) => (
                  <Badge key={idx} variant="secondary" className="gap-1 bg-red-600 text-white hover:bg-red-700">
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(idx)}
                      className="ml-1 hover:text-white"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="style"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-white">CV Style *</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger className="bg-gray-800 border-gray-600 text-white">
                    <SelectValue placeholder="Select CV style" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="bg-gray-800 border-gray-600">
                  <SelectItem value="corporate" className="text-white hover:bg-gray-700">Corporate (Formal, Clean)</SelectItem>
                  <SelectItem value="creative" className="text-white hover:bg-gray-700">Creative (Unique, Dynamic)</SelectItem>
                  <SelectItem value="minimal" className="text-white hover:bg-gray-700">Minimal (Short, Clear)</SelectItem>
                  <SelectItem value="startup" className="text-white hover:bg-gray-700">Startup (Flexible, Impact Focused)</SelectItem>
                </SelectContent>
              </Select>
              <FormDescription className="text-gray-400">Overall CV style</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="level"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-white">Career Level *</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger className="bg-gray-800 border-gray-600 text-white">
                    <SelectValue placeholder="Select your career level" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="bg-gray-800 border-gray-600">
                  <SelectItem value="no-experience" className="text-white hover:bg-gray-700">No Experience (Student/Recent Graduate)</SelectItem>
                  <SelectItem value="intern" className="text-white hover:bg-gray-700">Intern</SelectItem>
                  <SelectItem value="junior" className="text-white hover:bg-gray-700">Junior (1-3 years)</SelectItem>
                  <SelectItem value="mid" className="text-white hover:bg-gray-700">Mid-Level (3+ years)</SelectItem>
                </SelectContent>
              </Select>
              <FormDescription className="text-gray-400">Your career level</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}

