"use client";

import React from "react";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";

interface SmartEnquiryFormProps {
  defaultPathwayId?: string;
  sourcePage?: string;
  formId?: string;
  formType?: string;
  formName?: string;
  leadSubsource?: string;
  defaultCountry?: string;
  defaultExamination?: string;
  interestedServiceName?: string;
  submitLabel?: string;
  heading?: string;
  subheading?: string;
}

export function SmartEnquiryForm({
  defaultPathwayId = "dha",
  sourcePage = "/",
  formId = "smart_enquiry_form",
  formType = "profile_evaluation",
  formName = "PhysioSphere Profile Evaluation Form",
  leadSubsource = "",
  defaultCountry,
  defaultExamination,
  interestedServiceName,
  submitLabel = "Request Profile Evaluation",
  heading = "Request Your International Profile Evaluation",
  subheading = "Share your qualification and preferred country pathway. Your enquiry is stored cleanly with our counselling team for guided next steps.",
}: SmartEnquiryFormProps) {
  return (
    <LeadCaptureForm
      defaultPathwayId={defaultPathwayId}
      originatingPage={sourcePage}
      formId={formId}
      formType={formType}
      formName={formName}
      leadSubsource={leadSubsource}
      defaultCountry={defaultCountry}
      defaultExamination={defaultExamination}
      interestedServiceName={interestedServiceName}
      submitLabel={submitLabel}
      heading={heading}
      subheading={subheading}
      showExperienceBand
      showConsultationSlot
      enableWhatsAppContinuation
      enableEmailContinuation
      enableCopyBrief
    />
  );
}
