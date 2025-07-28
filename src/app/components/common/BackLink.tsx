import Link from 'next/link';
import { FaArrowLeft } from 'react-icons/fa';

export default function BackLink({
  href = '/',
  label = 'Back to Home',
}: {
  href?: string;
  label?: string;
}) {
  return (
    <div className="max-w-xl mx-auto w-full mb-8">
      <Link
        href={href}
        className="inline-flex items-center transition text-sm hover:text-gray-400"
      >
        <FaArrowLeft className="mr-2 w-3 h-3" />
        {label}
      </Link>
    </div>
  );
}
