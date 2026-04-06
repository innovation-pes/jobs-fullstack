import { motion } from "motion/react";
import { useNavigate, Link } from "react-router";
import { ArrowRight, Briefcase, TrendingUp, Users } from "lucide-react";
// Assets: add your exported images to public/assets/ (or keep .svg placeholders)
const backgroundImage = "/assets/background.png";
const logoImage = "/assets/logo.png";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Full Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${backgroundImage})` }}
      >
        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 via-blue-800/70 to-blue-900/80"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header with Logo + Admin */}
        <header className="px-8 py-6 flex items-center justify-between gap-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <img src={logoImage} alt="PESITM" className="h-16 w-auto" />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <Link
              to="/admin/login"
              className="text-sm font-medium text-white/90 hover:text-white px-4 py-2 rounded-lg border border-white/25 bg-white/10 hover:bg-white/15 backdrop-blur-sm transition-colors"
            >
              Admin
            </Link>
          </motion.div>
        </header>

        {/* Main Content */}
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="max-w-5xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <h1 className="text-5xl md:text-7xl mb-6 text-white font-bold tracking-tight">
                Career Opportunities Portal
              </h1>
              <p className="text-lg md:text-xl text-gray-100 mb-12 max-w-3xl mx-auto leading-relaxed font-normal">
                Connect with top employers, explore career paths, and land your dream job with AI-powered matching and personalized recommendations
              </p>

              <motion.button
                onClick={() => navigate("/dashboard")}
                className="bg-red-600 hover:bg-red-700 text-white px-10 py-4 rounded-lg inline-flex items-center gap-3 text-base font-semibold transition-all shadow-2xl"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
              >
                Explore Opportunities
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.7 }}
              className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8"
            >
              {[
                { icon: Briefcase, number: "Active Job Updates", label: "Real-time notifications" },
                { icon: TrendingUp, number: "Trend Alerts", label: "Stay ahead of the curve" },
                { icon: Users, number: "Higher Placement Rates", label: "Success-driven outcomes" },
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20"
                  whileHover={{ scale: 1.05, backgroundColor: "rgba(255, 255, 255, 0.15)" }}
                  transition={{ duration: 0.2 }}
                >
                  <stat.icon className="w-10 h-10 text-white mx-auto mb-3" />
                  <div className="text-2xl mb-2 text-white font-bold">{stat.number}</div>
                  <div className="text-gray-200 text-sm font-medium">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Footer */}
        <footer className="px-8 py-6 text-center text-gray-300">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="text-sm"
          >
            © 2026 PESITM. Empowering students to achieve their career goals.
          </motion.p>
        </footer>
      </div>
    </div>
  );
}