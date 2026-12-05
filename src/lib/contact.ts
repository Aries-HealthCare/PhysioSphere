export const CONTACT = {
  brandName: "PhysioSphere",
  founderName: "Dr. Khyati M. Shah",
  phoneDisplay: "+91 97699 40263",
  phoneRaw: "+919769940263",
  phoneHref: "tel:+919769940263",
  whatsappNumber: "919769940263",
  email: "Physiosphereinc@gmail.com",
  emailHref: "mailto:Physiosphereinc@gmail.com",
  instagramUrl: "https://www.instagram.com/Physiospherein",
  instagramHandle: "@Physiospherein",
  websiteUrl: "https://www.physiosphere.in",
  designerName: "Aries HealthCare International Pvt Ltd",
  designerWhatsappNumber: "919372681410",
} as const;

export interface ConsultationInput {
  name: string;
  pathwayName: string;
  qualification: string;
  cityState?: string;
  consultationTime?: string;
  message?: string;
}

export function buildWhatsAppUrl(message: string): string {
  const clean = message.trim();
  if (!clean) {
    return `https://wa.me/${CONTACT.whatsappNumber}`;
  }
  return `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(clean)}`;
}

export function buildPathwayWhatsAppUrl(pathwayLabel: string): string {
  return buildWhatsAppUrl(
    `Hello PhysioSphere, I am a physiotherapist from India interested in the ${pathwayLabel} licensing pathway. Please guide me regarding eligibility, examination preparation and coaching packages.`
  );
}

export function buildDesignerWhatsAppUrl(
  message = "Hello Aries HealthCare International Pvt Ltd, I visited PhysioSphere and would like to connect."
): string {
  const clean = message.trim();
  if (!clean) {
    return `https://wa.me/${CONTACT.designerWhatsappNumber}`;
  }
  return `https://wa.me/${CONTACT.designerWhatsappNumber}?text=${encodeURIComponent(clean)}`;
}

export function buildMailtoUrl(subject: string, body: string): string {
  return `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(body.trim())}`;
}

export function formatConsultationMessage(input: ConsultationInput): string {
  const name = input.name.trim() || "A Physiotherapist";
  const pathway = input.pathwayName.trim() || "International Licensure";
  const qualification = input.qualification.trim() || "Physiotherapy Professional";
  const cityState = input.cityState?.trim();
  const slot = input.consultationTime?.trim();
  const extra = input.message?.trim();

  const lines = [
    `Hello ${CONTACT.founderName} & PhysioSphere Team,`,
    "",
    `Name: ${name}`,
    `Qualification: ${qualification}`,
    `Target Pathway: ${pathway}`,
  ];

  if (cityState) {
    lines.push(`City / State: ${cityState}`);
  }
  if (slot) {
    lines.push(`Preferred Consultation Time: ${slot}`);
  }
  if (extra) {
    lines.push(`Question: ${extra}`);
  }

  lines.push("", "I would like to schedule a 1-on-1 counseling evaluation.");
  return lines.join("\n");
}
