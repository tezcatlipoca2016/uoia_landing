import { Button } from "@/components/ui/button";
import { ArrowRight, Check, Quote } from "lucide-react";

export default function Home() {
  return (
    <div className="w-full overflow-hidden">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 bg-gradient-to-b from-teal-50 to-white overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <img
            src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663029268014/kJkVfBYImitGxwIT.jpeg"
            alt="Background"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/50 to-white/80"></div>

        <div className="container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left Content */}
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-teal-100 text-teal-700 rounded-full text-sm font-medium mb-6 border border-teal-200">
                <span>✨</span>
                <span>Welcome to the Future of Education</span>
              </div>

              <h1 className="text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                Universal One <br />
                <span className="bg-gradient-to-r from-teal-600 via-purple-600 to-orange-500 bg-clip-text text-transparent">
                  International Academy
                </span>
              </h1>

              <p className="text-lg text-gray-600 mb-8 max-w-md leading-relaxed">
                Empowering the next generation of Knowledge Seekers through S.T.E.A.M. innovation, global citizenship, and creative leadership.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <Button
                  asChild
                  size="lg"
                  className="bg-teal-600 hover:bg-teal-700 text-white shadow-lg hover:shadow-xl transition-all"
                >
                  <a href="https://universaloneacademy.com/registration-2026" target="_blank" rel="noopener noreferrer">
                    Apply for Admission
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="border-2 border-gray-300 hover:bg-gray-50"
                >
                  <a href="https://universaloneacademy.com/giveaway-2" target="_blank" rel="noopener noreferrer">
                    Scholarship Giveaway
                  </a>
                </Button>
              </div>

              {/* Stats */}
              <div className="flex flex-wrap gap-8 pt-8 border-t border-gray-200">
                <div>
                  <div className="text-3xl font-bold text-gray-900">150k+</div>
                  <div className="text-sm text-gray-600 uppercase tracking-wide font-medium">Scholarships</div>
                </div>
                <div className="h-12 w-px bg-gray-300"></div>
                <div>
                  <div className="text-3xl font-bold text-gray-900">50+</div>
                  <div className="text-sm text-gray-600 uppercase tracking-wide font-medium">Countries</div>
                </div>
                <div className="h-12 w-px bg-gray-300"></div>
                <div>
                  <div className="text-3xl font-bold text-gray-900">100%</div>
                  <div className="text-sm text-gray-600 uppercase tracking-wide font-medium">S.T.E.A.M. Focus</div>
                </div>
              </div>
            </div>

            {/* Right Image */}
            <div className="relative">
              <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
                <img
                  src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663029268014/IXDTDPneiTxfxomc.jpeg"
                  alt="Students learning in a futuristic classroom"
                  className="w-full h-auto"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl p-4 shadow-xl border border-gray-100 max-w-xs">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-xs text-gray-600 uppercase tracking-wide font-semibold">Global Campus</div>
                    <div className="text-sm font-bold text-gray-900">Connecting Minds</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="relative py-20 lg:py-32 bg-white">
        <div className="absolute inset-0 opacity-5">
          <img
            src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663029268014/XHKZLUNMNnPHSyxl.jpeg"
            alt="Background"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Image */}
            <div className="order-2 lg:order-1">
              <div className="rounded-3xl overflow-hidden shadow-xl" style={{ borderRadius: "40px 4px 40px 4px" }}>
                <img
                  src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663029268014/natPRXusyadxVEOI.jpeg"
                  alt="Eco-friendly campus vision"
                  className="w-full h-auto"
                />
              </div>
            </div>

            {/* Content */}
            <div className="order-1 lg:order-2">
              <div className="text-teal-600 uppercase text-sm font-bold tracking-widest mb-4">Our Philosophy</div>
              <h2 className="text-4xl lg:text-5xl font-bold mb-6 leading-tight">
                Where <span className="text-teal-600">Nature</span> Meets <span className="text-orange-500">Technology</span>
              </h2>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                At UOIA, we believe in a Solarpunk future where technology harmonizes with the natural world. Our curriculum is designed to foster:
              </p>

              <ul className="space-y-4 mb-8">
                <li className="flex items-start gap-3">
                  <Check className="w-6 h-6 text-orange-500 flex-shrink-0 mt-1" />
                  <div>
                    <strong className="text-gray-900">Critical Thinking:</strong>
                    <span className="text-gray-600"> Solving real-world problems.</span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-6 h-6 text-orange-500 flex-shrink-0 mt-1" />
                  <div>
                    <strong className="text-gray-900">Creative Expression:</strong>
                    <span className="text-gray-600"> Art as a catalyst for innovation.</span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-6 h-6 text-orange-500 flex-shrink-0 mt-1" />
                  <div>
                    <strong className="text-gray-900">Global Citizenship:</strong>
                    <span className="text-gray-600"> Understanding our interconnected world.</span>
                  </div>
                </li>
              </ul>

              <Button
                asChild
                variant="ghost"
                className="text-teal-600 hover:text-teal-700 font-bold text-lg p-0 h-auto"
              >
                <a href="https://universaloneacademy.com/about" target="_blank" rel="noopener noreferrer">
                  Read Our Mission <ArrowRight className="w-5 h-5 ml-2 inline" />
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Pathways Section */}
      <section className="relative py-20 lg:py-32 bg-teal-50">
        <div className="absolute inset-0 opacity-5">
          <img
            src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663029268014/LzljbxaBuDYZRNko.jpeg"
            alt="Background"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="container relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">
              Your Child's <span className="bg-gradient-to-r from-teal-600 to-purple-600 bg-clip-text text-transparent">Journey</span>
            </h2>
            <p className="text-xl text-gray-600">Tailored educational pathways for every stage of development.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Early Years */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
              <div className="relative h-64 overflow-hidden">
                <img
                  src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663029268014/jENzfMjiROpaUodF.jpeg"
                  alt="Early Years Classroom"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 right-4 bg-white text-teal-600 px-3 py-1 rounded-full text-sm font-bold shadow-md">
                  Ages 3-6
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-2xl font-bold mb-3">Early Years</h3>
                <p className="text-gray-600 mb-4">
                  Play-based learning that sparks curiosity and builds a strong foundation in S.T.E.A.M. concepts.
                </p>
                <a href="https://universaloneacademy.com/registration-2026" className="text-orange-500 font-semibold hover:text-orange-600 flex items-center gap-2">
                  Learn More <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Primary */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
              <div className="relative h-64 overflow-hidden">
                <img
                  src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663029268014/BGBtGShVTnptUvZY.jpeg"
                  alt="Primary Students"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 right-4 bg-white text-teal-600 px-3 py-1 rounded-full text-sm font-bold shadow-md">
                  Ages 7-11
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-2xl font-bold mb-3">Primary</h3>
                <p className="text-gray-600 mb-4">
                  Hands-on projects, robotics, and environmental science to develop critical thinking skills.
                </p>
                <a href="https://universaloneacademy.com/registration-2026" className="text-orange-500 font-semibold hover:text-orange-600 flex items-center gap-2">
                  Learn More <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Secondary */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
              <div className="relative h-64 overflow-hidden">
                <img
                  src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663029268014/UfAGxmjyObPgzFvr.jpeg"
                  alt="Secondary Lab"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 right-4 bg-white text-teal-600 px-3 py-1 rounded-full text-sm font-bold shadow-md">
                  Ages 12-18
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-2xl font-bold mb-3">Secondary</h3>
                <p className="text-gray-600 mb-4">
                  Advanced curriculum preparing students for university and leadership in a global society.
                </p>
                <a href="https://universaloneacademy.com/registration-2026" className="text-orange-500 font-semibold hover:text-orange-600 flex items-center gap-2">
                  Learn More <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* S.T.E.A.M. Curriculum Section */}
      <section className="relative py-20 lg:py-32 bg-white">
        <div className="absolute inset-0 opacity-5">
          <img
            src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663029268014/kJkVfBYImitGxwIT.jpeg"
            alt="Background"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="container relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">
              A Holistic <span className="bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">S.T.E.A.M.</span> Approach
            </h2>
            <p className="text-xl text-gray-600">Science, Technology, Engineering, Arts, and Mathematics integrated into every lesson.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {/* Science */}
            <div className="bg-teal-50 p-8 rounded-xl text-center hover:shadow-lg transition-shadow">
              <div className="text-5xl mb-4">🔬</div>
              <h3 className="text-xl font-bold mb-3">Science</h3>
              <p className="text-gray-600">Biology, Chemistry, and Environmental Science with hands-on labs.</p>
            </div>

            {/* Technology */}
            <div className="bg-blue-50 p-8 rounded-xl text-center hover:shadow-lg transition-shadow">
              <div className="text-5xl mb-4">💻</div>
              <h3 className="text-xl font-bold mb-3">Technology</h3>
              <p className="text-gray-600">Coding, AI, and Digital Literacy for the modern age.</p>
            </div>

            {/* Engineering */}
            <div className="bg-orange-50 p-8 rounded-xl text-center hover:shadow-lg transition-shadow">
              <div className="text-5xl mb-4">⚙️</div>
              <h3 className="text-xl font-bold mb-3">Engineering</h3>
              <p className="text-gray-600">Robotics, 3D Printing, and Sustainable Design.</p>
            </div>

            {/* Arts */}
            <div className="bg-purple-50 p-8 rounded-xl text-center hover:shadow-lg transition-shadow">
              <div className="text-5xl mb-4">🎨</div>
              <h3 className="text-xl font-bold mb-3">Arts</h3>
              <p className="text-gray-600">Visual Arts, Music, and Drama to fuel creativity.</p>
            </div>

            {/* Mathematics */}
            <div className="bg-pink-50 p-8 rounded-xl text-center hover:shadow-lg transition-shadow">
              <div className="text-5xl mb-4">📐</div>
              <h3 className="text-xl font-bold mb-3">Mathematics</h3>
              <p className="text-gray-600">Logic, Geometry, and Financial Literacy.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="relative py-20 lg:py-32 bg-teal-50">
        <div className="container relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">
              Voices of the <span className="text-teal-600">Future</span>
            </h2>
            <p className="text-xl text-gray-600">Hear from our community of parents and students.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Testimonial 1 */}
            <div className="bg-white p-8 rounded-xl shadow-lg">
              <Quote className="w-8 h-8 text-teal-600 mb-4" />
              <p className="text-lg text-gray-900 mb-6 leading-relaxed">
                UOIA has completely transformed how my daughter views learning. She wakes up excited for school every single day.
              </p>
              <div className="flex items-center gap-4">
                <img
                  src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663029268014/mJahxrWARWqWZsWB.png"
                  alt="Parent"
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <h4 className="font-bold text-gray-900">Sarah J.</h4>
                  <span className="text-sm text-gray-600">Parent of Year 4 Student</span>
                </div>
              </div>
            </div>

            {/* Testimonial 2 */}
            <div className="bg-white p-8 rounded-xl shadow-lg">
              <Quote className="w-8 h-8 text-teal-600 mb-4" />
              <p className="text-lg text-gray-900 mb-6 leading-relaxed">
                The robotics program is amazing! I learned how to code and build my own solar-powered car. It's the best school ever.
              </p>
              <div className="flex items-center gap-4">
                <img
                  src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663029268014/UfwwakStIbJOlEff.png"
                  alt="Student"
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <h4 className="font-bold text-gray-900">Michael T.</h4>
                  <span className="text-sm text-gray-600">Year 6 Student</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-20 lg:py-32 bg-white">
        <div className="container relative z-10">
          <div className="relative rounded-3xl overflow-hidden p-12 lg:p-20 text-center">
            <div className="absolute inset-0 -z-10">
              <img
                src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663029268014/cjRreGUDaQiunrWl.jpeg"
                alt="Background"
                className="w-full h-full object-cover opacity-40"
              />
            </div>
            <div className="absolute inset-0 -z-10 bg-gradient-to-b from-teal-600/70 to-purple-600/70"></div>

            <div className="relative z-10">
              <h2 className="text-4xl lg:text-5xl font-bold text-white mb-4">
                Join the <span className="text-white">Knowledge Seekers</span>
              </h2>
              <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
                Enrollment is open for the upcoming academic year. Secure your child's future today.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  asChild
                  size="lg"
                  className="bg-orange-500 hover:bg-orange-600 text-white shadow-lg hover:shadow-xl"
                >
                  <a href="https://universaloneacademy.com/registration-2026" target="_blank" rel="noopener noreferrer">
                    Apply Now
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="border-2 border-white/50 text-white hover:bg-white/10"
                >
                  <a href="https://universaloneacademy.com/giveaway-2" target="_blank" rel="noopener noreferrer">
                    Scholarship Info
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
