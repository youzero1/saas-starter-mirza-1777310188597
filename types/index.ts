export interface JobListing {
  id: string;
  title: string;
  company: string;
  location: string | null;
  description: string | null;
  employment_type: string;
  application_url: string | null;
  created_at: string;
}

export interface JobFormData {
  title: string;
  company: string;
  location: string;
  description: string;
  employment_type: string;
  application_url: string;
}
