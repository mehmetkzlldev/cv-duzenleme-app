"use client";

import { UseFormReturn, useFieldArray } from "react-hook-form";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { CvFormValues } from "@/lib/validation";
import SectionCard from "../SectionCard";

interface Step3EducationProps {
  form: UseFormReturn<CvFormValues>;
}

export default function Step3Education({ form }: Step3EducationProps) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "education",
  });

  const addEducation = () => {
    append({
      school: "",
      department: "",
      startDate: "",
      endDate: "",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Eğitim</h2>
        <p className="text-muted-foreground">
          Eğitim geçmişinizi ekleyin (en az bir eğitim gereklidir)
        </p>
      </div>

      <AnimatePresence mode="popLayout">
        {fields.map((field, index) => (
          <FormField
            key={field.id}
            control={form.control}
            name={`education.${index}`}
            render={() => (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
              >
                <SectionCard
                  index={index}
                  title="Eğitim"
                  onRemove={() => remove(index)}
                  canRemove={fields.length > 1}
                >
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name={`education.${index}.school`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Okul *</FormLabel>
                          <FormControl>
                            <Input placeholder="Üniversite/Lise adı" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`education.${index}.department`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Bölüm *</FormLabel>
                          <FormControl>
                            <Input placeholder="Bölüm/Fakülte" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-3">
                      <FormField
                        control={form.control}
                        name={`education.${index}.startDate`}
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
                        name={`education.${index}.endDate`}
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
        onClick={addEducation}
        className="w-full gap-2"
      >
        <Plus className="w-4 h-4" />
        Eğitim Ekle
      </Button>
    </div>
  );
}

