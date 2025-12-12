"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { SectionHeaderProps } from "@/lib/types";

export default function SectionHeader({
  title,
  addButtonLabel,
  onAdd,
  required = false,
}: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <Label>
        {title}
        {required && " *"}
      </Label>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onAdd}
        className="gap-2"
      >
        <Plus className="w-4 h-4" />
        {addButtonLabel}
      </Button>
    </div>
  );
}

