"use client";

import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cardEntryVariants } from "@/lib/constants";
import { SectionCardProps } from "@/lib/types";

export default function SectionCard({
  index,
  title,
  onRemove,
  canRemove = true,
  children,
}: SectionCardProps) {
  return (
    <motion.div
      variants={cardEntryVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="p-4 border rounded-lg space-y-3 bg-muted/50"
    >
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium">{title} {index + 1}</span>
        {canRemove && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onRemove}
            className="h-8 w-8 p-0 text-destructive"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
      </div>
      {children}
    </motion.div>
  );
}

