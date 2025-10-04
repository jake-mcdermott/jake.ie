import Link from 'next/link';
import Image from 'next/image';
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaAppleAlt,
  FaInstagram,
  FaFacebook,
  FaWhatsapp,
  FaCheckCircle,
  FaDumbbell,
  FaYoutube,
  FaEnvelope,
  FaPhoneAlt
} from 'react-icons/fa';

export default function PersonalTrainerPage() {  
    const links = [
      {
        label: 'Book a session with Eoin',
        href: '#', // Change to actual booking URL
        icon: <FaCalendarAlt className="w-5 h-5 mr-3" />
      },
      {
        label: 'Get free diet plan',
        href: '#', // Change to actual diet plan link
        icon: <FaAppleAlt className="w-5 h-5 mr-3" />
      },
      {
        label: 'Access my free workout plans',
        href: '#', // Change to actual workout plan link
        icon: <FaDumbbell className="w-5 h-5 mr-3" />
      },
      {
        label: 'Watch my fitness tutorials on YouTube',
        href: '#', // Change to YouTube channel link
        icon: <FaYoutube className="w-5 h-5 mr-3" />
      },
      {
        label: 'Follow me on Instagram for tips',
        href: '#',
        icon: <FaInstagram className="w-5 h-5 mr-3" />
      },
    ];
    
    const sectionTitle = "text-3xl font-bold mb-8 text-white";
  
    return (
      <main className="bg-black text-white min-h-screen">
        <section className="relative w-full">
          {/* Back Link */}
          <div className="absolute top-4 left-4 sm:static sm:max-w-xl sm:mx-auto sm:w-full sm:px-6 sm:pt-6 z-10">
          </div>
  
          {/* Mobile full-width image, Desktop circular */}
          <div className={`relative w-full aspect-square sm:aspect-auto sm:w-[320px] sm:h-[320px] sm:rounded-full sm:overflow-hidden sm:mx-auto sm:mt-8 transition-opacity duration-200 ease-out`}>
            <Image
              src="/examples/pt.jpg"
              alt="Personal Trainer Hero"
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/90 sm:bg-none" />
          </div>
          <div className="px-4 text-center mt-6 sm:mt-8">
            <h1 className="text-4xl font-bold text-white">Peak Personal Training</h1>
            <p className="text-white/80 text-lg mt-2 max-w-md mx-auto">
              Helping you become your strongest self - online & in-person personal training with Eoin in Dublin.
              <br />
              <span className="text-sm text-white/60">Group Classes · Diet Plans · 1-on-1 Coaching</span>
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-green-400 font-semibold mt-3">
              <FaCheckCircle className="text-green-400" />
              Fully Certified Personal Trainer
            </div>
          </div>
        </section>
  
        <div className="px-6 pt-6">
          <section className="max-w-md mx-auto mb-18 flex flex-col gap-4">
            {links.map((link, idx) => (
              <Link
                key={idx}
                href={link.href}
                target={link.href.startsWith('http') ? '_blank' : undefined}
                rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                className={`py-3 px-6 rounded-full font-semibold transition flex items-center justify-start text-white bg-pink-600 hover:bg-pink-500`}
              >
                {link.icon}
                <span>{link.label}</span>
              </Link>
            ))}
          </section>
  
          <section className="max-w-xl mx-auto mb-16 border-t border-white/10 pt-12">
            <h2 className={sectionTitle}>Services Offered</h2>
            <ul className="space-y-3 text-white/90 text-lg">
              {[
                '1-on-1 Personal Training',
                'Online Fitness Coaching',
                'Custom Meal Plans',
                'Strength & Conditioning Programs',
                'Injury Prevention & Mobility Work',
                'Beginner to Advanced Levels',
                'Flexible Session Times & Packages'
              ].map((text, i) => (
                <li key={i} className="flex items-center gap-2">
                  <FaCheckCircle className="text-pink-500 w-5 h-5 self-center" />
                  {text}
                </li>
              ))}
            </ul>
          </section>
  
          <section className="max-w-xl mx-auto mb-16 border-t border-white/10 pt-12">
            <h2 className={sectionTitle}>Client Feedback</h2>
            <p className="text-white/60 mb-3">
              Real results from real clients. See how our services have helped transform lives.
            </p>
            <div className="space-y-6">
              {/* Testimonial 1 */}
              <div className="bg-black/50 p-2 rounded-xl shadow-md">
                <p className="text-lg text-white italic">
                  “Peak Personal Training helped me lose 10kg in 3 months. The results speak for themselves.”
                </p>
                <footer className="mt-4 text-sm text-white/70">- Claire, Clontarf</footer>
              </div>
  
              {/* Testimonial 2 */}
              <div className="bg-black/50 p-2 rounded-xl shadow-md">
                <p className="text-lg text-white italic">
                  “I finally found a trainer who listens and customizes the program to my exact needs. I’ve never felt better.”
                </p>
                <footer className="mt-4 text-sm text-white/70">- Jack, Lucan</footer>
              </div>
  
              {/* Testimonial 3 */}
              <div className="bg-black/50 p-2 rounded-xl shadow-md">
                <p className="text-lg text-white italic">
                  “I’ve never been more confident in my fitness journey. The personal attention and encouragement I get here is unmatched.”
                </p>
                <footer className="mt-4 text-sm text-white/70">- Sarah, Leixlip</footer>
              </div>
            </div>
          </section>
  
          <section className="max-w-xl mx-auto mb-16 border-t border-white/10 pt-12">
            <h2 className={sectionTitle}>Weekly Class Schedule</h2>
            <p className="text-white/60 mb-4">Join our group classes throughout the week - open to all levels! Your first class is free.</p>
            
            <div className="overflow-x-auto">
              <table className="min-w-full text-white/80 border border-white/10">
                <thead>
                  <tr className="bg-white/5">
                    <th className="text-left px-4 py-2 font-semibold">Day</th>
                    <th className="text-left px-4 py-2 font-semibold">Class</th>
                    <th className="text-left px-4 py-2 font-semibold">Location</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="px-4 py-2">Monday 7PM</td>
                    <td className="px-4 py-2">HIIT</td>
                    <td className="px-4 py-2">Lucan Gym</td>
                  </tr>
                  <tr className="bg-white/5">
                    <td className="px-4 py-2">Wednesday 6PM</td>
                    <td className="px-4 py-2">Strength Training</td>
                    <td className="px-4 py-2">Rathmines Studio</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2">Friday 7AM</td>
                    <td className="px-4 py-2">Sunrise Mobility</td>
                    <td className="px-4 py-2">Clontarf Seafront</td>
                  </tr>
                  <tr className="bg-white/5">
                    <td className="px-4 py-2">Saturday 11AM</td>
                    <td className="px-4 py-2">Bootcamp</td>
                    <td className="px-4 py-2">Phoenix Park</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
  
          <section className="max-w-3xl mx-auto mb-16 border-t border-white/10 pt-12">
            <h2 className={sectionTitle}>Our Classes</h2>
            
            {/* 1-on-1 Personal Training */}
            <div className="flex flex-col sm:flex-row gap-8 mb-16">
              <div className="w-full sm:w-1/2">
                <Image
                  src="/examples/pt-class-1.jpg" // Replace with your image path
                  alt="1-on-1 Personal Training"
                  className="w-full h-auto object-cover rounded-lg"
                  width={500}
                  height={500}        
                />
              </div>
              <div className="w-full sm:w-1/2 text-white/80">
                <h3 className="text-2xl font-semibold mb-4">1-on-1 Personal Training</h3>
                <p>
                  Experience personalized training that focuses on your individual goals. Whether you're looking to
                  lose weight, build muscle, or improve mobility, our 1-on-1 sessions are tailored to your needs.
                  With a variety of training styles, we ensure every session brings you closer to your fitness
                  goals. Get the most out of every workout with dedicated support and expert guidance.
                </p>
              </div>
            </div>
  
            <hr className="border-t-2 border-white/30 mb-16" />  {/* Horizontal line */}
  
            {/* Class 1: HIIT */}
            <div className="flex flex-col sm:flex-row gap-8 mb-16">
              <div className="w-full sm:w-1/2">
                <Image
                  src="/examples/pt-class-2.jpg" // Replace with your image path
                  alt="HIIT Class"
                  className="w-full h-auto object-cover rounded-lg"
                  width={500}
                  height={500}        
                />
              </div>
              <div className="w-full sm:w-1/2 text-white/80">
                <h3 className="text-2xl font-semibold mb-4">HIIT (High-Intensity Interval Training)</h3>
                <p>
                  Get your heart pumping and burn calories with this fast-paced class that combines intense bursts
                  of exercise with short rest periods. Whether you’re aiming for fat loss, improved cardiovascular
                  health, or just a solid workout, our HIIT sessions push you to your limits while keeping the pace
                  fun and exciting.
                </p>
              </div>
            </div>
  
            <hr className="border-t-2 border-white/30 mb-16" />  {/* Horizontal line */}
  
            {/* Class 2: Strength Training */}
            <div className="flex flex-col sm:flex-row gap-8 mb-16">
              <div className="w-full sm:w-1/2">
                <Image
                  src="/examples/pt-class-3.jpg" // Replace with your image path
                  alt="Strength Training Class"
                  className="w-full h-auto object-cover rounded-lg"
                  width={500}
                  height={500}        
                />
              </div>
              <div className="w-full sm:w-1/2 text-white/80">
                <h3 className="text-2xl font-semibold mb-4">Strength Training</h3>
                <p>
                  Build muscle, increase strength, and boost your metabolism with a class designed to target
                  different muscle groups. Whether you’re lifting weights or using bodyweight exercises, this class
                  focuses on proper form and technique to ensure you're building muscle safely and effectively.
                </p>
              </div>
            </div>
  
            <hr className="border-t-2 border-white/30 mb-16" />  {/* Horizontal line */}
  
            {/* Class 3: Mobility & Flexibility */}
            <div className="flex flex-col sm:flex-row gap-8 mb-16">
              <div className="w-full sm:w-1/2">
                <Image
                  src="/examples/pt-class-4.jpg" // Replace with your image path
                  alt="Mobility & Flexibility Class"
                  className="w-full h-auto object-cover rounded-lg"
                  width={500}
                  height={500}        
                />
              </div>
              <div className="w-full sm:w-1/2 text-white/80">
                <h3 className="text-2xl font-semibold mb-4">Mobility & Flexibility</h3>
                <p>
                  Improve your range of motion, reduce injury risk, and increase overall flexibility. This class
                  combines stretching, mobility drills, and yoga-inspired movements to enhance joint health and
                  flexibility, keeping your body agile and ready for any challenge.
                </p>
              </div>
            </div>
  
            <hr className="border-t-2 border-white/30 mb-16" />  {/* Horizontal line */}
  
            {/* Class 4: Bootcamp */}
            <div className="flex flex-col sm:flex-row gap-8">
              <div className="w-full sm:w-1/2">
                <Image
                  src="/examples/pt-class-5.jpg" // Replace with your image path
                  alt="Bootcamp Class"
                  className="w-full h-auto object-cover rounded-lg"
                  width={500}
                  height={500}        
                />
              </div>
              <div className="w-full sm:w-1/2 text-white/80">
                <h3 className="text-2xl font-semibold mb-4">Bootcamp</h3>
                <p>
                  Ready to work hard and have fun? Our Bootcamp classes combine high-intensity exercises with
                  circuit training to help you improve endurance, strength, and agility. Whether you’re a beginner
                  or a seasoned athlete, our Bootcamp class will challenge you in a supportive, motivating
                  environment.
                </p>
              </div>
            </div>
          </section>
  
          <section className="max-w-xl mx-auto mb-16 border-t border-white/10 pt-12">
            <h2 className={sectionTitle}>Locations</h2>
            <p className="text-white/60 mb-4">
              We offer classes and personal training sessions at select locations throughout Dublin.
            </p>
  
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {/* 1-on-1 Personal Training */}
              <div className="p-4 border border-white/10 rounded-lg">
                <h3 className="text-xl font-semibold text-white">1-on-1 Personal Training</h3>
                <p className="text-white/80">Lucan Gym</p>
                <a
                  href="https://www.google.com/maps"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-pink-500 hover:text-pink-400"
                >
                  View on Google Maps
                </a>
              </div>
  
              {/* HIIT Class */}
              <div className="p-4 border border-white/10 rounded-lg">
                <h3 className="text-xl font-semibold text-white">HIIT Class</h3>
                <p className="text-white/80">Rathmines Studio</p>
                <a
                  href="https://www.google.com/maps"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-pink-500 hover:text-pink-400"
                >
                  View on Google Maps
                </a>
              </div>
  
              {/* Strength Training */}
              <div className="p-4 border border-white/10 rounded-lg">
                <h3 className="text-xl font-semibold text-white">Strength Training</h3>
                <p className="text-white/80">Phoenix Park</p>
                <a
                  href="https://www.google.com/maps"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-pink-500 hover:text-pink-400"
                >
                  View on Google Maps
                </a>
              </div>
  
              {/* Mobility & Flexibility */}
              <div className="p-4 border border-white/10 rounded-lg">
                <h3 className="text-xl font-semibold text-white">Mobility & Flexibility</h3>
                <p className="text-white/80">Clontarf Seafront</p>
                <a
                  href="https://www.google.com/maps"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-pink-500 hover:text-pink-400"
                >
                  View on Google Maps
                </a>
              </div>
  
              {/* Bootcamp Class */}
              <div className="p-4 border border-white/10 rounded-lg">
                <h3 className="text-xl font-semibold text-white">Bootcamp Class</h3>
                <p className="text-white/80">Clontarf Seafront</p>
                <a
                  href="https://www.google.com/maps"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-pink-500 hover:text-pink-400"
                >
                  View on Google Maps
                </a>
              </div>
            </div>
          </section>
  
          <section className="max-w-xl mx-auto mb-12 border-t border-zinc-800 pt-12">
            <h2 className={sectionTitle}>Book Your Appointment</h2>
            <p className="text-zinc-400 mb-6">
              Ready to get started with personal training? Book your appointment now and let’s get you on track to achieving your goals!
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 mb-4">
              {/* WhatsApp Button */}
              <Link
                href="https://wa.me/353851234567"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 px-5 bg-green-600 hover:bg-green-500 text-white font-bold uppercase tracking-wider border border-green-700 shadow-sm transition flex items-center justify-center rounded-full"
              >
                <FaWhatsapp className="w-5 h-5 mr-3" />
                WhatsApp
              </Link>
  
              {/* Email Button */}
              <Link
                href="mailto:info@dublinautos.ie"
                className="flex-1 py-3 px-5 text-white bg-pink-600 hover:bg-pink-500 font-bold uppercase tracking-wider shadow-sm transition flex items-center justify-center rounded-full"
              >
                <FaEnvelope className="w-5 h-5 mr-3" />
                Email
              </Link>
            </div>
  
            {/* Book Your Free Intro Class Button */}
            <Link
              href="tel:0851234567"
              className="block text-center py-3 px-5 bg-zinc-800 hover:bg-zinc-700 text-white-500 font-bold uppercase tracking-wider border border-zinc-700 shadow-sm transition rounded-full"
            >
              <FaPhoneAlt className="w-5 h-5 inline-block mr-2" />
              Book your free intro class
            </Link>
          </section>
        </div>
  
        <footer className="text-center text-white/40 text-sm mt-16 pb-8 bg-black">
          <p>&copy; {new Date().getFullYear()} Peak Personal Training. Made by Jake.ie</p>
        </footer>
      </main>
    );
  }
  