export { AVAILABLE_SUBSCRIPTION_PLANS, DRAFT_STATUS_LABELS } from '@/lib/profile-branding';

const STRING_FIELDS = [
  'companyName',
  'companyType',
  'siret',
  'phone',
  'address',
  'city',
  'postalCode',
  'website',
  'description',
  'logo',
  'accommodationDetails',
  'workEnvironment',
  'cityInfo',
  'publicTransport',
  'brandSlogan',
  'brandPrimaryColor',
  'brandSecondaryColor',
  'brandAccentColor',
  'heroImage',
  'ownerName',
  'ownerRole',
  'ownerMessage',
  'ownerPhoto',
  'brandStory',
];

const STRING_ARRAY_FIELDS = [
  'establishmentPhotos',
  'accommodationPhotos',
  'benefits',
  'nearbyAttractions',
  'brandPhotos',
  'teamPhotos',
  'brandValues',
];

const BOOLEAN_FIELDS = [
  'hasAccommodation',
  'hasTransport',
  'hasMeals',
  'hasUniform',
  'hasTraining',
];

const NUMBER_FIELDS = [
  'teamSize',
];

const JSON_FIELDS = [
  'socialLinks',
  'openingHours',
];

const ADMIN_DOCUMENT_KEYS = [
  'kbis',
  'insuranceCertificates',
  'hygieneCertificates',
  'safetyCertificates',
  'bankDetails',
  'otherDocuments',
];

type DraftInput = Record<string, unknown> | null | undefined;

type SanitizedDraft = Record<string, unknown>;

const sanitizeString = (value: unknown) => {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length ? trimmed : null;
};

const sanitizeStringArray = (value: unknown) => {
  if (!Array.isArray(value)) {
    return [] as string[];
  }
  return value
    .map((item) => (typeof item === 'string' ? item.trim() : String(item)))
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
};

const sanitizeJson = (value: unknown) => {
  if (!value || typeof value !== 'object') {
    return null;
  }
  try {
    return JSON.parse(JSON.stringify(value));
  } catch (error) {
    return null;
  }
};

const sanitizeAdminDocuments = (value: unknown) => {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const docInput = value as Record<string, unknown>;
  const sanitized: Record<string, unknown> = {};

  const extractDocumentUrl = (entry: unknown) => {
    if (typeof entry === 'string') {
      return sanitizeString(entry);
    }
    if (entry && typeof entry === 'object' && 'url' in (entry as Record<string, unknown>)) {
      const maybeUrl = (entry as Record<string, unknown>).url;
      return sanitizeString(maybeUrl);
    }
    return null;
  };

  ADMIN_DOCUMENT_KEYS.forEach((key) => {
    if (!(key in docInput)) {
      return;
    }

    const current = docInput[key];

    if (key === 'otherDocuments' && Array.isArray(current)) {
      const documents = current
        .map((entry) => {
          if (!entry || typeof entry !== 'object') {
            return null;
          }
          const typed = entry as Record<string, unknown>;
          const name = sanitizeString(typed.name);
          const url = sanitizeString(typed.url);
          if (!name || !url) {
            return null;
          }
          return { name, url };
        })
        .filter(Boolean);
      if (documents.length) {
        sanitized.otherDocuments = documents;
      }
      return;
    }

    if (key === 'insuranceCertificates' || key === 'hygieneCertificates' || key === 'safetyCertificates') {
      const entries = Array.isArray(current)
        ? current
            .map(extractDocumentUrl)
            .filter((url): url is string => Boolean(url))
        : sanitizeStringArray(current);
      if (entries.length) {
        sanitized[key] = entries;
      }
      return;
    }

    if (key === 'bankDetails') {
      const details = typeof current === 'object' && current && 'url' in (current as Record<string, unknown>)
        ? sanitizeString((current as Record<string, unknown>).url)
        : sanitizeString(current);
      if (details) {
        sanitized.bankDetails = details;
      }
      return;
    }

    if (key === 'kbis') {
      const kbis = extractDocumentUrl(current);
      if (kbis) {
        sanitized.kbis = kbis;
      }
      return;
    }

    sanitized[key] = current;
  });

  return Object.keys(sanitized).length ? sanitized : null;
};

export const sanitizeNullableString = (value: unknown) => sanitizeString(value);

export const sanitizeProfileDraft = (input: DraftInput): SanitizedDraft => {
  if (!input || typeof input !== 'object') {
    return {};
  }

  const payload = input as Record<string, unknown>;
  const sanitized: SanitizedDraft = {};

  STRING_FIELDS.forEach((field) => {
    if (field in payload) {
      sanitized[field] = sanitizeString(payload[field]);
    }
  });

  STRING_ARRAY_FIELDS.forEach((field) => {
    if (field in payload) {
      sanitized[field] = sanitizeStringArray(payload[field]);
    }
  });

  BOOLEAN_FIELDS.forEach((field) => {
    if (field in payload) {
      sanitized[field] = Boolean(payload[field]);
    }
  });

  NUMBER_FIELDS.forEach((field) => {
    if (field in payload) {
      const value = payload[field];
      if (typeof value === 'number') {
        sanitized[field] = value;
      } else if (typeof value === 'string') {
        const parsed = Number.parseInt(value, 10);
        sanitized[field] = Number.isNaN(parsed) ? null : parsed;
      } else {
        sanitized[field] = null;
      }
    }
  });

  JSON_FIELDS.forEach((field) => {
    if (field in payload) {
      sanitized[field] = sanitizeJson(payload[field]);
    }
  });

  if ('adminDocuments' in payload) {
    sanitized.adminDocuments = sanitizeAdminDocuments(payload.adminDocuments);
  }

  return sanitized;
};
