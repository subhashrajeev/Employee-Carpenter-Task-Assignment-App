import Link from "next/link";
import { Users, Hammer } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-4xl w-full mx-auto p-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Employee Task Assignment System
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Manage tasks, attendance, and payments for your carpenter team
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Link
            href="/manager"
            className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 p-8 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1"
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Users className="w-10 h-10 text-blue-600 dark:text-blue-400" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Manager Dashboard
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Manage employees, assign tasks, track attendance, and process payments
              </p>
            </div>
          </Link>

          <Link
            href="/employee"
            className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 p-8 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1"
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Hammer className="w-10 h-10 text-green-600 dark:text-green-400" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Employee App
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                View tasks, mark completion, upload photos, and punch in/out
              </p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
