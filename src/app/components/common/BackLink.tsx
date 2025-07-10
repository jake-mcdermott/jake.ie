import Link from 'next/link';
import { FaArrowLeft } from 'react-icons/fa';

export default function BackLink() {
  return (
    <div className="max-w-xl mx-auto w-full mb-8">
      <Link
        href="/"
        className="inline-flex items-center text-white/60 hover:text-white transition text-sm"
      >
        <FaArrowLeft className="mr-2 w-3 h-3" />
        Back to Home
      </Link>
    </div>
  );
}
