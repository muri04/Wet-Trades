import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form } from "@/components/ui/form";
import { Subcontractor, SubcontractorFormData } from "@/types/subcontractor";
import { SubcontractorFormHeader } from "./form/SubcontractorFormHeader";
import { SubcontractorFormFields } from "./form/SubcontractorFormFields";
import { SubcontractorFormActions } from "./form/SubcontractorFormActions";
import { DuplicateSubcontractorModal } from "./DuplicateSubcontractorModal";
import { useDuplicateCheck } from "../hooks/useDuplicateCheck";
import { useSubcontractors } from "@/hooks/useSubcontractors";

const formSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  representativeName: z.string().min(1, "Representative name is required"),
  commercialRegistration: z
    .string()
    .min(1, "Commercial registration is required"),
  taxCardNo: z.string().min(1, "Tax card number is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().regex(/^[0-9]{11}$/, "Phone must be 11 digits"),
  secondaryphone: z.string().regex(/^[0-9]{11}$/, "Secondary phone must be 11 digits"),
});

interface SubcontractorFormProps {
  subcontractor?: Subcontractor;
  onSubmit: (data: SubcontractorFormData) => void;
  onCancel: () => void;
}

export function SubcontractorForm({
  subcontractor,
  onSubmit,
  onCancel,
}: SubcontractorFormProps) {
  const { subcontractors } = useSubcontractors();
  const {
    showDuplicateModal,
    duplicateResult,
    validateAndCheck,
    closeDuplicateModal,
  } = useDuplicateCheck(subcontractors, subcontractor?.id);

  const form = useForm<SubcontractorFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      companyName: subcontractor?.companyName || "",
      representativeName: subcontractor?.representativeName || "",
      commercialRegistration: subcontractor?.commercialRegistration || "",
      taxCardNo: subcontractor?.taxCardNo || "",
      email: subcontractor?.email || "",
      phone: subcontractor?.phone || "",
      secondaryphone: subcontractor?.secondaryphone || "",
    },
  });

  const handleSubmit = (data: SubcontractorFormData) => {
    // Check for duplicates before submitting
    const isValid = validateAndCheck(data);
    if (!isValid) {
      return; // Don't submit if duplicates found
    }
    onSubmit(data);
  };

  return (
    <div className="space-y-6">
      <SubcontractorFormHeader subcontractor={subcontractor} />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          <SubcontractorFormFields control={form.control} />
          <SubcontractorFormActions
            subcontractor={subcontractor}
            onCancel={onCancel}
          />
        </form>
      </Form>

      <DuplicateSubcontractorModal
        open={showDuplicateModal}
        onClose={closeDuplicateModal}
        duplicateSubcontractor={duplicateResult.duplicateSubcontractor}
        duplicateFields={duplicateResult.duplicateFields}
      />
    </div>
  );
}
