
import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuthV2 } from '../../hooks/useAuthV2';

interface Partner {
    id: string;
    name: string;
    code: string;
    status: 'active' | 'paused';
    createdAt: string;
    stats: {
        referrals: number;
        activeSubscriptions: number;
        totalCommission: number;
    };
}

export default function AdminPartners() {
    const { user, isLoading: authLoading } = useAuthV2();
    const router = useRouter();
    const [partners, setPartners] = useState<Partner[]>([]);
    const [loading, setLoading] = useState(true);
    const [newName, setNewName] = useState('');
    const [createLoading, setCreateLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login?redirect=/admin/partners');
        } else if (user) {
            fetchPartners();
        }
    }, [user, authLoading, router]);

    async function fetchPartners() {
        try {
            const res = await fetch('/api/admin/partners');
            if (res.ok) {
                const data = await res.json();
                setPartners(data.partners);
            } else {
                setError('Failed to load partners');
            }
        } catch (err) {
            setError('Network error');
        } finally {
            setLoading(false);
        }
    }

    async function handleCreate(e: React.FormEvent) {
        e.preventDefault();
        if (!newName.trim()) return;

        setCreateLoading(true);
        setError('');

        try {
            const res = await fetch('/api/admin/partners', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newName }),
            });

            if (res.ok) {
                setNewName('');
                fetchPartners();
            } else {
                const data = await res.json();
                setError(data.error || 'Failed to create partner');
            }
        } catch (err) {
            setError('Failed to create partner');
        } finally {
            setCreateLoading(false);
        }
    }

    async function toggleStatus(id: string, currentStatus: 'active' | 'paused') {
        try {
            const res = await fetch(`/api/admin/partners/${id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: currentStatus }),
            });

            if (res.ok) {
                fetchPartners();
            }
        } catch (err) {
            console.error('Failed to toggle status', err);
        }
    }

    if (authLoading || !user) {
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Head>
                <title>Partner Management | Admin</title>
            </Head>

            <header className="bg-white shadow">
                <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-gray-900">Partner Management</h1>
                    <Link href="/" className="text-sm text-gray-500 hover:text-gray-900">
                        Back to Home
                    </Link>
                </div>
            </header>

            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                {/* Create Partner Form */}
                <div className="bg-white shadow sm:rounded-lg mb-8 p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">Add New Partner</h2>
                    <form onSubmit={handleCreate} className="flex gap-4">
                        <input
                            type="text"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            placeholder="Partner Name (e.g. Ahmed)"
                            className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                            disabled={createLoading}
                        />
                        <button
                            type="submit"
                            disabled={createLoading || !newName.trim()}
                            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                        >
                            {createLoading ? 'Creating...' : 'Create Partner'}
                        </button>
                    </form>
                    {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
                </div>

                {/* Partners List */}
                <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                    {loading ? (
                        <div className="p-6 text-center text-gray-500">Loading partners...</div>
                    ) : partners.length === 0 ? (
                        <div className="p-6 text-center text-gray-500">No partners found. Create one above.</div>
                    ) : (
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Name / Code
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Stats
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {partners.map((partner) => (
                                    <tr key={partner.id}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{partner.name}</div>
                                            <div className="text-sm text-gray-500 font-mono bg-gray-100 inline-block px-2 py-0.5 rounded mt-1">
                                                {partner.code}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${partner.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                                }`}>
                                                {partner.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <div className="flex flex-col gap-1">
                                                <span>👥 Referrals: {partner.stats.referrals}</span>
                                                <span>💳 Active Subs: {partner.stats.activeSubscriptions}</span>
                                                <span>💰 Commission: ${partner.stats.totalCommission.toFixed(2)}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => toggleStatus(partner.id, partner.status)}
                                                className={`text-indigo-600 hover:text-indigo-900 ${partner.status === 'active' ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'
                                                    }`}
                                            >
                                                {partner.status === 'active' ? 'Pause' : 'Activate'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </main>
        </div>
    );
}
