export const services = [
  { id: 1, title: "Emergency Care", description: "24/7 emergency medical services with rapid response teams.", icon: "🚑" },
  { id: 2, title: "Cardiology", description: "Comprehensive heart care including diagnostics and surgery.", icon: "❤️" },
  { id: 3, title: "Neurology", description: "Expert neurological care for brain and spine disorders.", icon: "🧠" },
  { id: 4, title: "Orthopedics", description: "Advanced bone and joint treatments and rehabilitation.", icon: "🦴" },
  { id: 5, title: "Pediatrics", description: "Compassionate healthcare for infants and children.", icon: "👶" },
  { id: 6, title: "Dermatology", description: "Complete skin care and cosmetic dermatology solutions.", icon: "✨" },
  { id: 7, title: "Ophthalmology", description: "Advanced eye care from routine check-ups to surgery.", icon: "👁️" },
  { id: 8, title: "Laboratory", description: "State-of-the-art diagnostic lab with quick results.", icon: "🔬" },
]

export const specializations = [
  "Cardiologist", "Neurologist", "Pediatrician", "Orthopedic Surgeon",
  "Dermatologist", "General Surgeon", "Gynecologist", "ENT Specialist", "Ophthalmologist"
]

const defaultDoctors = [
  { id: 1, name: "Dr. Sarah Johnson", specialization: "Cardiologist", experience: "12 years", availability: "Available", rating: 4.9, image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop&crop=face", schedule: "Mon - Fri, 9:00 AM - 5:00 PM", email: "sarah.johnson@medicare.com", phone: "+1 (555) 101-2001", location: "New York, USA" },
  { id: 2, name: "Dr. Michael Chen", specialization: "Neurologist", experience: "15 years", availability: "Available", rating: 4.8, image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop&crop=face", schedule: "Mon - Wed, 10:00 AM - 6:00 PM", email: "michael.chen@medicare.com", phone: "+1 (555) 101-2002", location: "San Francisco, USA" },
  { id: 3, name: "Dr. Emily Rodriguez", specialization: "Pediatrician", experience: "8 years", availability: "Available", rating: 4.7, image: "https://images.unsplash.com/photo-1594824476967-48c8b964ac31?w=400&h=400&fit=crop&crop=face", schedule: "Mon - Sat, 8:00 AM - 4:00 PM", email: "emily.rodriguez@medicare.com", phone: "+1 (555) 101-2003", location: "Chicago, USA" },
  { id: 4, name: "Dr. James Wilson", specialization: "Orthopedic Surgeon", experience: "20 years", availability: "On Leave", rating: 4.9, image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&h=400&fit=crop&crop=face", schedule: "Tue - Thu, 11:00 AM - 7:00 PM", email: "james.wilson@medicare.com", phone: "+1 (555) 101-2004", location: "Houston, USA" },
  { id: 5, name: "Dr. Priya Patel", specialization: "Dermatologist", experience: "10 years", availability: "Available", rating: 4.6, image: "https://images.unsplash.com/photo-1651008376811-b90baee60c1f?w=400&h=400&fit=crop&crop=face", schedule: "Mon - Fri, 9:00 AM - 3:00 PM", email: "priya.patel@medicare.com", phone: "+1 (555) 101-2005", location: "Mumbai, India" },
  { id: 6, name: "Dr. Robert Kim", specialization: "General Surgeon", experience: "18 years", availability: "Available", rating: 4.8, image: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&h=400&fit=crop&crop=face", schedule: "Mon - Fri, 8:00 AM - 2:00 PM", email: "robert.kim@medicare.com", phone: "+1 (555) 101-2006", location: "Seoul, South Korea" },
  { id: 7, name: "Dr. Lisa Thompson", specialization: "Gynecologist", experience: "14 years", availability: "Available", rating: 4.7, image: "https://images.unsplash.com/photo-1551836022-deb4988cc6c0?w=400&h=400&fit=crop&crop=face", schedule: "Mon - Thu, 10:00 AM - 5:00 PM", email: "lisa.thompson@medicare.com", phone: "+1 (555) 101-2007", location: "London, UK" },
  { id: 8, name: "Dr. Ahmed Hassan", specialization: "ENT Specialist", experience: "11 years", availability: "Available", rating: 4.5, image: "https://images.unsplash.com/photo-1638202993928-7267aad84c31?w=400&h=400&fit=crop&crop=face", schedule: "Mon - Fri, 9:00 AM - 4:00 PM", email: "ahmed.hassan@medicare.com", phone: "+1 (555) 101-2008", location: "Dubai, UAE" },
  { id: 9, name: "Dr. Maria Garcia", specialization: "Ophthalmologist", experience: "16 years", availability: "Available", rating: 4.8, image: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=400&fit=crop&crop=face", schedule: "Tue - Sat, 9:00 AM - 4:00 PM", email: "maria.garcia@medicare.com", phone: "+1 (555) 101-2009", location: "Madrid, Spain" },
]

export const getDoctors = () => {
  const saved = localStorage.getItem('doctors')
  if (saved) return JSON.parse(saved)
  localStorage.setItem('doctors', JSON.stringify(defaultDoctors))
  return defaultDoctors
}

export const saveDoctors = (doctors) => {
  localStorage.setItem('doctors', JSON.stringify(doctors))
}
