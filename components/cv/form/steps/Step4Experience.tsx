"use client";

import { UseFormReturn, useFieldArray } from "react-hook-form";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { CvFormValues } from "@/lib/validation";
import SectionCard from "../SectionCard";

interface Step4ExperienceProps {
  form: UseFormReturn<CvFormValues>;
}

export default function Step4Experience({ form }: Step4ExperienceProps) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "experience",
  });

  const addExperience = () => {
    append({
      company: "",
      role: "",
      startDate: "",
      endDate: "",
      description: "",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2 text-white">Work Experience</h2>
        <p className="text-gray-400">
          Add your work experience (optional, you can skip if you don't have any)
        </p>
      </div>

      {fields.length === 0 && (
        <div className="text-center py-8 border-2 border-dashed rounded-lg text-muted-foreground">
          <p>No experience added yet</p>
          <p className="text-sm mt-2 text-gray-400">You can skip this step if you don't have experience</p>
        </div>
      )}

      <AnimatePresence mode="popLayout">
        {fields.map((field, index) => (
          <FormField
            key={field.id}
            control={form.control}
            name={`experience.${index}`}
            render={() => (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
              >
                <SectionCard
                  index={index}
                  title="Experience"
                  onRemove={() => remove(index)}
                >
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <FormField
                        control={form.control}
                        name={`experience.${index}.company`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Şirket *</FormLabel>
                            <FormControl>
                              <Input placeholder="Şirket adı" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`experience.${index}.role`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Pozisyon *</FormLabel>
                            <FormControl>
                              <Input placeholder="Pozisyon" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <FormField
                        control={form.control}
                        name={`experience.${index}.startDate`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Başlangıç *</FormLabel>
                            <FormControl>
                              <Input type="month" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`experience.${index}.endDate`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Bitiş</FormLabel>
                            <FormControl>
                              <Input
                                type="month"
                                {...field}
                                value={field.value || ""}
                                placeholder="Devam ediyorsa boş bırakın"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name={`experience.${index}.description`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Açıklama *</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Yaptığınız işler, sorumluluklar, başarılar..."
                              rows={3}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </SectionCard>
              </motion.div>
            )}
          />
        ))}
      </AnimatePresence>

      <Button
        type="button"
        variant="outline"
        onClick={addExperience}
        className="w-full gap-2"
      >
        <Plus className="w-4 h-4" />
        Add Experience
      </Button>
    </div>
  );
}

