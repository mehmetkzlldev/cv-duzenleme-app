"use client";

import { UseFormReturn } from "react-hook-form";
import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CvFormValues } from "@/lib/validation";

interface Step1BasicInfoProps {
  form: UseFormReturn<CvFormValues>;
}

export default function Step1BasicInfo({ form }: Step1BasicInfoProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2 text-white">Basic Information</h2>
        <p className="text-gray-400">
          Enter your basic personal information for your CV
        </p>
      </div>

      <FormField
        control={form.control}
        name="fullName"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-white">Full Name *</FormLabel>
            <FormControl>
              <Input
                placeholder="e.g. John Doe"
                className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                {...field}
              />
            </FormControl>
            <FormDescription className="text-gray-400">Enter your full name</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="title"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-white">Position / Title *</FormLabel>
            <FormControl>
              <Input
                placeholder="e.g. Frontend Developer"
                className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                {...field}
              />
            </FormControl>
            <FormDescription className="text-gray-400">Your current or target position</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="language"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-white">CV Language *</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger className="bg-gray-800 border-gray-600 text-white">
                  <SelectValue placeholder="Select CV language" />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-gray-800 border-gray-600">
                <SelectItem value="tr" className="text-white hover:bg-gray-700">Turkish</SelectItem>
                <SelectItem value="en" className="text-white hover:bg-gray-700">English</SelectItem>
              </SelectContent>
            </Select>
            <FormDescription className="text-gray-400">Which language should your CV be in?</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="targetRole"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-white">Target Position (Optional)</FormLabel>
            <FormControl>
              <Input
                placeholder="e.g. Frontend Developer, Sales Specialist"
                className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                {...field}
                value={field.value || ""}
              />
            </FormControl>
            <FormDescription className="text-gray-400">
              If you're preparing a CV for a specific position, enter it here
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}

