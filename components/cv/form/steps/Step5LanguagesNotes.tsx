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

interface Step5LanguagesNotesProps {
  form: UseFormReturn<CvFormValues>;
}

export default function Step5LanguagesNotes({ form }: Step5LanguagesNotesProps) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "languages",
  });

  const addLanguage = () => {
    append({
      name: "",
      level: "",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2 text-white">Languages & Additional Notes</h2>
        <p className="text-gray-400">
          Add your language skills and any additional notes
        </p>
      </div>

      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {fields.map((field, index) => (
            <FormField
              key={field.id}
              control={form.control}
              name={`languages.${index}`}
              render={() => (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                >
                  <SectionCard
                    index={index}
                    title="Dil"
                    onRemove={() => remove(index)}
                  >
                    <div className="grid grid-cols-2 gap-3">
                      <FormField
                        control={form.control}
                        name={`languages.${index}.name`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Dil *</FormLabel>
                            <FormControl>
                              <Input placeholder="Örn: İngilizce" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`languages.${index}.level`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Seviye *</FormLabel>
                            <FormControl>
                              <Input placeholder="Örn: İleri, Orta, Başlangıç" {...field} />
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
          onClick={addLanguage}
          className="w-full gap-2"
        >
          <Plus className="w-4 h-4" />
          Dil Ekle
        </Button>
      </div>

      <FormField
        control={form.control}
        name="extraNotes"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Ek Notlar (Opsiyonel)</FormLabel>
            <FormControl>
              <Textarea
                placeholder="CV'de belirtmek istediğiniz ek bilgiler..."
                rows={4}
                {...field}
                value={field.value || ""}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}

