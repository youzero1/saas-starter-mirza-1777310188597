export interface PersonFormData {
  name: string;
  title: string;
  bio: string;
  email: string;
  phone: string;
  website: string;
  photo_url: string;
}

export interface PersonListing {
  id: string;
  name: string;
  title: string | null;
  bio: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  photo_url: string | null;
  created_at: string;
}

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
