import { User, Mail, Phone, MapPin, Briefcase, GraduationCap } from "lucide-react";

export default function ProfilePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-gray-900 mb-3">Profile</h1>
        <p className="text-gray-600">Manage your profile and preferences.</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 h-32"></div>

        {/* Profile Content */}
        <div className="p-8">
          <div className="flex items-start gap-6 -mt-20 mb-8">
            <div className="bg-white rounded-full p-2 shadow-lg">
              <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center">
                <User className="w-12 h-12 text-gray-400" />
              </div>
            </div>
            <div className="mt-16 flex-1">
              <h2 className="text-gray-900 mb-2">Student Name</h2>
              <p className="text-gray-600">Computer Science Engineering</p>
            </div>
            <button className="mt-16 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
              Edit Profile
            </button>
          </div>

          {/* Information Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Contact Information */}
            <div className="space-y-4">
              <h3 className="text-gray-900 mb-4">Contact Information</h3>

              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <Mail className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-gray-600">Email</p>
                  <p className="text-gray-900">student@pesitm.edu</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <Phone className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-gray-600">Phone</p>
                  <p className="text-gray-900">+91 98765 43210</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <MapPin className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-gray-600">Location</p>
                  <p className="text-gray-900">Bangalore, India</p>
                </div>
              </div>
            </div>

            {/* Academic Information */}
            <div className="space-y-4">
              <h3 className="text-gray-900 mb-4">Academic Information</h3>

              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <GraduationCap className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-gray-600">Department</p>
                  <p className="text-gray-900">Computer Science & Engineering</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <Briefcase className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-gray-600">Year</p>
                  <p className="text-gray-900">Final Year (2025-2026)</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <User className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-gray-600">CGPA</p>
                  <p className="text-gray-900">8.5 / 10.0</p>
                </div>
              </div>
            </div>
          </div>

          {/* Skills */}
          <div className="mt-8">
            <h3 className="text-gray-900 mb-4">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {["React", "JavaScript", "Python", "Java", "SQL", "Git", "HTML/CSS", "Node.js"].map(
                (skill) => (
                  <span
                    key={skill}
                    className="px-4 py-2 bg-blue-50 text-blue-600 rounded-full border border-blue-200"
                  >
                    {skill}
                  </span>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
