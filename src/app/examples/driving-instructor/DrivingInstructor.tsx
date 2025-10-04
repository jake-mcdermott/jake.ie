// app/examples/driving-instructor/ClientPage.tsx
'use client';

import Link from 'next/link';
import Image from 'next/image';
import Script from 'next/script';
import { useState } from 'react';
import {
  FaCheckCircle,
  FaArrowLeft,
  FaMousePointer,
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaCar,
  FaWhatsapp,
} from 'react-icons/fa';

export default function DrivingInstructorPage() {
    const [loaded, setLoaded] = useState(false);

    const links = [
        {
            label: 'Call to Book a Lesson',
            href: 'tel:0851234567',
            icon: <FaPhoneAlt className="w-5 h-5 mr-3" />,
        },
        {
            label: 'Message me on WhatsApp',
            href: '#',
            icon: <FaWhatsapp className="w-5 h-5 mr-3" />,
        },
        {
            label: 'Book with our online portal',
            href: '#',
            icon: <FaMousePointer className="w-5 h-5 mr-3" />,
        },
        {
            label: 'View Prices & Packages',
            href: '/examples/driving-prices.pdf',
            icon: <FaCar className="w-5 h-5 mr-3" />,
        },
    ];

    const sectionTitle = 'text-3xl font-semibold mb-6 text-gray-800 font-fjalla';

    return (
        <main className="bg-gray-100 text-gray-900 min-h-screen font-sans px-6 pt-25">            
            <section className="relative w-full bg-gray-100 text-gray-900 pb-12">
                <div
                    className={`relative w-[100vw] sm:mx-auto sm:w-[280px] sm:h-[280px] sm:rounded-full sm:overflow-hidden sm:mt-8 aspect-square sm:aspect-auto transition-opacity duration-200 ease-out ${
                        loaded ? 'opacity-100' : 'opacity-0'
                    }`}
                >
                    <Image
                        src="/examples/driving-instructor.jpg"
                        alt="John Driving Instructor"
                        fill
                        className="object-cover"
                        priority
                        onLoadingComplete={() => setLoaded(true)}
                    />
                    <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-gray-100 sm:hidden pointer-events-none" />
                </div>

                <div className="px-4 text-center mt-6 sm:mt-8">
                    <h1 className="text-5xl font-bold text-gray-900 font-fjalla">John's Driving School</h1>
                    <p className="text-gray-700 text-lg mt-2 max-w-md mx-auto">
                        Expert driving lessons in Dublin - RSA approved. EDT sessions, pre-test prep, and confidence coaching to help you pass first time.
                    </p>
                    <div className="flex items-center justify-center gap-2 text-sm text-emerald-600 font-semibold mt-3">
                        <FaCheckCircle className="text-emerald-600" />
                        RSA Certified Driving Instructor
                    </div>
                </div>
            </section>

            <section className="max-w-md mx-auto mb-16 flex flex-col gap-4">
                {links.map((link, idx) => (
                    <Link
                        key={idx}
                        href={link.href}
                        target={link.href.endsWith('.pdf') || link.href.startsWith('http') ? '_blank' : undefined}
                        rel={link.href.endsWith('.pdf') || link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                        className="py-3 px-6 rounded-lg font-semibold transition flex items-center justify-start bg-indigo-600 text-white hover:bg-indigo-500"
                    >
                        {link.icon}
                        <span>{link.label}</span>
                    </Link>
                ))}
            </section>

            <section className="max-w-4xl mx-auto mb-16 border-t border-gray-200 pt-12 px-6">
                <h2 className={sectionTitle}>About Your Instructor</h2>
                <div className="flex flex-col sm:flex-row gap-8 items-start">
                    <div className="w-full sm:w-1/2 aspect-[4/3] relative overflow-hidden rounded-md border border-gray-200 shadow-md">
                        <Image
                            src="/examples/driving-instructor-2.jpg"
                            alt="John - Driving Instructor"
                            fill
                            className="object-cover object-top"
                        />
                    </div>
                    <div className="flex-1 text-slate-700">
                        <p className="mb-4">
                            Hi, I'm John, an RSA Approved Driving Instructor with over 8 years of experience helping learners across Dublin
                            build confidence and pass their test first time.
                        </p>
                        <p className="mb-4">
                            I offer a calm, supportive approach to driving lessons - tailored to your pace and goals. Whether you're just
                            starting EDT, preparing for your test, or returning to driving after a break, I'll make sure you feel safe,
                            skilled, and road-ready.
                        </p>
                        <p>
                            Lessons are available in manual or automatic, with flexible pickup in Dublin 6, 8, and surrounding areas. Let's
                            get you on the road!
                        </p>
                    </div>
                </div>

                <div className="mt-12">
                    <h3 className="text-xl font-semibold text-slate-800 mb-4 text-center">Qualifications & Affiliations</h3>
                    <div className="flex justify-center items-center flex-wrap gap-6">
                        <Image
                            src="/examples/adi-logo.jpg"
                            alt="Approved Driving Instructor"
                            width={100}
                            height={100}
                            className="object-contain h-16"
                        />
                        <Image
                            src="/examples/rsa-logo.jpg"
                            alt="Road Safety Authority"
                            width={100}
                            height={100}
                            className="object-contain h-16"
                        />
                    </div>
                </div>
            </section>

            <section className="max-w-3xl mx-auto mb-16 border-t border-gray-200 pt-12">
                <h2 className={sectionTitle}>Teaching Resources</h2>
                <p className="text-gray-600 mb-8">
                    Handy links and materials to support your learning - from EDT guides to mock test checklists.
                </p>
                <ul className="space-y-4">
                    {[
                        { label: 'Essential Driver Training (EDT) Guide', href: '/examples/sample-pdf.pdf', type: 'PDF' },
                        { label: 'Mock Test Preparation Checklist', href: '/examples/sample-pdf.pdf', type: 'PDF' },
                        { label: 'RSA Rules of the Road', href: 'https://www.rsa.ie/services/learner-drivers/resources/rules-of-the-road', type: 'Link' },
                        { label: 'Local Test Routes Explained', href: '/examples/sample-pdf.pdf', type: 'Google Document' },
                    ].map((resource, idx) => (
                        <li key={idx}>
                            <Link
                                href={resource.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-between p-4 border border-gray-300 rounded-lg bg-slate-50 hover:bg-gray-50 transition"
                            >
                                <span className="font-medium text-blue-700">{resource.label}</span>
                                <span className="text-sm text-gray-500">{resource.type}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="w-full max-w-4xl mx-auto px-6 py-12">
                <h2 className={sectionTitle}>What Our Students Say</h2>
                <p className="text-gray-600 mb-4">
                    Real reviews from real learners - see why people trust us to help them pass.
                </p>
                <div className="rounded-lg overflow-hidden shadow-md border border-gray-200">
                    <Script src="https://static.elfsight.com/platform/platform.js" async />
                    <div
                        className="elfsight-app-71503bf7-6458-4d78-8e4d-e20c25f82c28"
                        data-elfsight-app-lazy
                    />
                </div>
            </section>

            <section className="max-w-4xl mx-auto mb-16 border-t border-gray-200 pt-12 px-6">
                <div className="mx-auto mb-2">
                    <h2 className={sectionTitle}>Collection Points</h2>
                    <p className="text-slate-600 mt-2">
                        Flexible pickup available from these locations.
                    </p>
                </div>
                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-2">
                    {[{
                        title: "Stephen's Green",
                        coords: '53.339493,-6.265886',
                        src: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1532.312520214102!2d-6.265219874155128!3d53.339341998120716!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x48670fdcb25bbc73%3A0x2f70984da509f00d!2sStephen%E2%80%99s%20Green%20Q%20Park!5e1!3m2!1sen!2sgr!4v1753282571691!5m2!1sen!2sgr'
                    }, {
                        title: "Harold's Cross",
                        coords: '53.330252,-6.278704',
                        src: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d369.2010545985561!2d-6.289600788068468!3d53.324681887476736!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x48670deafba97f9d%3A0x69c3a01022588ce0!2sPublic%20Tennis%20courts!5e1!3m2!1sen!2sgr!4v1753304783952!5m2!1sen!2sgr"
                    }].map((point, idx) => (
                        <div key={idx}>
                            <h3 className="text-lg font-semibold text-slate-700 mb-2">{point.title}</h3>
                            <div className="aspect-video rounded overflow-hidden shadow-md border border-gray-300 mb-3">
                                <iframe
                                    className="w-full h-full"
                                    src={point.src}
                                    allowFullScreen
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    title={`${point.title} Map`}
                                />
                            </div>
                            <Link
                                href={`https://www.google.com/maps/dir/?api=1&destination=${point.coords}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block text-center py-2 px-4 rounded-lg font-medium transition bg-indigo-600 text-white hover:bg-indigo-500"
                            >
                                <FaMapMarkerAlt className="inline-block mr-2" />
                                Get Directions
                            </Link>
                        </div>
                    ))}
                </div>
            </section>

            <section className="max-w-xl mx-auto mb-16 border-t border-gray-200 pt-12 text-center">
                <h2 className="text-5xl font-semibold mb-4 text-gray-800 font-fjalla">Ready to Hit the Road?</h2>
                <p className="text-gray-600 mb-6 text-lg">
                    Whether you're just starting EDT or prepping for your test, let's get you driving with confidence.
                </p>
                <div className="flex flex-col sm:flex-row justify-center items-center gap-4 w-full max-w-md mx-auto">
                    <Link
                        href="tel:0851234567"
                        className="w-full sm:w-auto flex-1 inline-flex items-center justify-center px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-500 transition"
                    >
                        <FaPhoneAlt className="w-5 h-5 mr-2" />
                        Call Now
                    </Link>
                    <Link
                        href="#"
                        className="w-full sm:w-auto flex-1 inline-flex items-center justify-center px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-500 transition"
                    >
                        <FaWhatsapp className="w-5 h-5 mr-2" />
                        WhatsApp Me
                    </Link>
                </div>
                <p className="mt-4 text-sm text-gray-500 text-center px-6">
                    Or email us anytime at{' '}
                    <Link href="mailto:info@johndriving.ie" className="underline hover:text-gray-700">
                        info@johndriving.ie
                    </Link>
                </p>
            </section>

            <footer className="text-center text-gray-400 text-sm mt-16 pb-4">
                <p>&copy; {new Date().getFullYear()} John Driving School. Built by Jake.ie</p>
            </footer>
        </main>
    );
}
