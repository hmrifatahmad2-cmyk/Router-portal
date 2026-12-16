'use client';

import React, { useState, useEffect, useCallback } from 'react';

interface Customer {
  id: string;
  sid: string;
  customer_name: string;
  area?: string;
  phone?: string;
  pppoe_pass?: string;
  onu_mac?: string;
  router_model: string;
  remote_ip: string;
  management_port: number;
  protocol: 'http' | 'https';
  status: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function RouterPortalPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchSid, setSearchSid] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState({
    sid: '',
    customer_name: '',
    area: '',
    phone: '',
    pppoe_pass: '',
    onu_mac: '',
    router_model: 'TP-Link / Standard Router',
    remote_ip: '',
    management_port: 8080,
    protocol: 'http',
    status: 'Done',
  });

  const fetchCustomers = useCallback(async (sidQuery = '') => {
    setLoading(true);
    setError('');
    try {
      const url = sidQuery.trim()
        ? `${API_BASE}/api/customers?sid=${encodeURIComponent(sidQuery.trim())}`
        : `${API_BASE}/api/customers`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('ডাটা লোড করতে সমস্যা হয়েছে');
      const data = await res.json();
      setCustomers(data);
    } catch (err: any) {
      setError(err?.message || 'ডাটা লোড করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCustomers(searchSid);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const endpoint = editingCustomer
        ? `${API_BASE}/api/customers/${editingCustomer.id}`
        : `${API_BASE}/api/customers`;
      const method = editingCustomer ? 'PUT' : 'POST';
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error('ডাটা সেভ করতে সমস্যা হয়েছে');
      setIsModalOpen(false);
      setEditingCustomer(null);
      setFormData({
        sid: '',
        customer_name: '',
        area: '',
        phone: '',
        pppoe_pass: '',
        onu_mac: '',
        router_model: 'TP-Link / Standard Router',
        remote_ip: '',
        management_port: 8080,
        protocol: 'http',
        status: 'Done',
      });
      fetchCustomers();
    } catch (err: any) {
      setError(err?.message || 'ডাটা সেভ করতে সমস্যা হয়েছে');
    }
  };

  const openAddNew = () => {
    setEditingCustomer(null);
    setFormData({
      sid: '',
      customer_name: '',
      area: '',
      phone: '',
      pppoe_pass: '',
      onu_mac: '',
      router_model: 'TP-Link / Standard Router',
      remote_ip: '',
      management_port: 8080,
      protocol: 'http',
      status: 'Done',
    });
    setIsModalOpen(true);
  };

  const openEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData({
      sid: customer.sid,
      customer_name: customer.customer_name,
      area: customer.area || '',
      phone: customer.phone || '',
      pppoe_pass: customer.pppoe_pass || '',
      onu_mac: customer.onu_mac || '',
      router_model: customer.router_model,
      remote_ip: customer.remote_ip,
      management_port: customer.management_port,
      protocol: customer.protocol,
      status: customer.status,
    });
    setIsModalOpen(true);
  };

  return (
    <div className="p-4 sm:p-6 bg-slate-900 min-h-screen text-slate-100">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-700 pb-4">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-teal-400 to-blue-400 bg-clip-text text-transparent">
              Customer Router Management
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Remote IP Control & Customer Portal
            </p>
          </div>
          <button
            onClick={openAddNew}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-500 rounded-lg text-sm font-medium transition cursor-pointer"
          >
            + Add New Customer
          </button>
        </header>

        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            placeholder="Search by SID (e.g., K-001)"
            value={searchSid}
            onChange={(e) => setSearchSid(e.target.value)}
            className="flex-1 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium transition cursor-pointer"
          >
            Search
          </button>
          <button
            type="button"
            onClick={() => {
              setSearchSid('');
              fetchCustomers('');
            }}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm transition cursor-pointer"
          >
            Reset
          </button>
        </form>

        {loading && (
          <div className="p-8 text-center text-slate-400 text-sm">
            Loading customer routers...
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-950/40 border border-red-800 text-red-300 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {customers.map((c) => (
            <div
              key={c.id}
              className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5 flex flex-col justify-between space-y-4 hover:border-slate-600 transition"
            >
              <div>
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-semibold text-teal-400 font-mono bg-teal-950/50 px-2 py-0.5 rounded">
                      {c.sid}
                    </span>
                    <h3 className="font-bold text-base mt-2">{c.customer_name}</h3>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    {c.status}
                  </span>
                </div>

                <div className="mt-4 text-xs text-slate-400 space-y-1">
                  <div>Model: <span className="text-slate-300 font-medium">{c.router_model}</span></div>
                  <div>Remote IP: <span className="text-slate-300 font-mono">{c.remote_ip}:{c.management_port}</span></div>
                  {c.phone && <div>Phone: {c.phone}</div>}
                  {c.onu_mac && <div>ONU Mac: {c.onu_mac}</div>}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-700/60 flex items-center justify-between">
                <a
                  href={`${c.protocol}://${c.remote_ip}:${c.management_port}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold transition inline-flex items-center gap-1.5"
                >
                  <span>Open Router</span>
                  <span>↗</span>
                </a>
                <button
                  onClick={() => openEdit(c)}
                  className="px-3.5 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-xs font-medium transition cursor-pointer"
                >
                  Edit
                </button>
              </div>
            </div>
          ))}

          {customers.length === 0 && !loading && (
            <div className="col-span-full p-8 text-center text-slate-500 text-sm border border-dashed border-slate-700 rounded-xl">
              No customers found.
            </div>
          )}
        </div>

        {isModalOpen && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-lg w-full p-6 space-y-4">
              <h2 className="text-lg font-bold">
                {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
              </h2>
              <form onSubmit={handleSave} className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1">SID *</label>
                    <input
                      required
                      type="text"
                      value={formData.sid}
                      onChange={(e) => setFormData({ ...formData, sid: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Customer Name *</label>
                    <input
                      required
                      type="text"
                      value={formData.customer_name}
                      onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1">Remote IP *</label>
                    <input
                      required
                      type="text"
                      value={formData.remote_ip}
                      onChange={(e) => setFormData({ ...formData, remote_ip: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Management Port *</label>
                    <input
                      required
                      type="number"
                      value={formData.management_port}
                      onChange={(e) => setFormData({ ...formData, management_port: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1">Router Model</label>
                    <input
                      type="text"
                      value={formData.router_model}
                      onChange={(e) => setFormData({ ...formData, router_model: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Protocol</label>
                    <select
                      value={formData.protocol}
                      onChange={(e) => setFormData({ ...formData, protocol: e.target.value as any })}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    >
                      <option value="http">http</option>
                      <option value="https">https</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1">Phone</label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">ONU Mac</label>
                    <input
                      type="text"
                      value={formData.onu_mac}
                      onChange={(e) => setFormData({ ...formData, onu_mac: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-500 rounded-lg text-xs font-medium cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
