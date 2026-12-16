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
  status?: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function RouterPortalPage() {
  const [customers, setCustomers] = useState&lt;Customer[]&gt;([]);
  const [searchSid, setSearchSid] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState&lt;Customer | null&gt;(null);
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
    protocol: 'http' as 'http' | 'https',
    status: 'Done',
  });

  const fetchCustomers = useCallback(async (sidQuery = '') =&gt; {
    setLoading(true);
    setError('');
    try {
      const url = sidQuery.trim()
        ? `${API_BASE}/api/customers?sid=${encodeURIComponent(sidQuery.trim())}`
        : `${API_BASE}/api/customers`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('ডেটা লোড করতে সমস্যা হয়েছে');
      const data = await res.json();
      setCustomers(Array.isArray(data) ? data : data.customers || []);
    } catch (err: any) {
      setError(err.message || 'সার্ভারের সাথে সংযোগ করা যাচ্ছে না');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() =&gt; {
    const timer = setTimeout(() =&gt; {
      fetchCustomers(searchSid);
    }, 300);
    return () =&gt; clearTimeout(timer);
  }, [searchSid, fetchCustomers]);

  const openAddModal = () =&gt; {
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

  const openEditModal = (customer: Customer) =&gt; {
    setEditingCustomer(customer);
    setFormData({
      sid: customer.sid,
      customer_name: customer.customer_name,
      area: customer.area || '',
      phone: customer.phone || '',
      pppoe_pass: customer.pppoe_pass || '',
      onu_mac: customer.onu_mac || '',
      router_model: customer.router_model || 'Standard Router',
      remote_ip: customer.remote_ip,
      management_port: customer.management_port || 8080,
      protocol: customer.protocol || 'http',
      status: customer.status || 'Done',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) =&gt; {
    e.preventDefault();
    setError('');
    try {
      const url = editingCustomer
        ? `${API_BASE}/api/customers/${editingCustomer.id}`
        : `${API_BASE}/api/customers`;
      const method = editingCustomer ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          management_port: Number(formData.management_port),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() =&gt; ({}));
        throw new Error(errData.error || 'তথ্য সংরক্ষণ করা যায়নি');
      }

      setIsModalOpen(false);
      fetchCustomers(searchSid);
    } catch (err: any) {
      setError(err.message || 'সেভ করার সময় ত্রুটি হয়েছে');
    }
  };

  return (
    &lt;main className="min-h-screen bg-slate-50 p-4 md:p-8 text-slate-900"&gt;
      &lt;div className="max-w-6xl mx-auto"&gt;
        &lt;div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6"&gt;
          &lt;div&gt;
            &lt;h1 className="text-2xl font-bold text-slate-800"&gt;কাস্টমার রাউটার ম্যানেজমেন্ট পোর্টাল&lt;/h1&gt;
            &lt;p className="text-sm text-slate-500"&gt;SID দিয়ে খুঁজুন এবং সরাসরি রিমোট রাউটার লগইন করুন&lt;/p&gt;
          &lt;/div&gt;
          &lt;button
            onClick={openAddModal}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2.5 rounded-lg shadow-sm transition"
          &gt;
            + নতুন কাস্টমার যোগ করুন
          &lt;/button&gt;
        &lt;/div&gt;

        {/* SID Search Bar */}
        &lt;div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6"&gt;
          &lt;label className="block text-sm font-medium text-slate-700 mb-1"&gt;SID দিয়ে সার্চ করুন&lt;/label&gt;
          &lt;div className="flex gap-2"&gt;
            &lt;input
              type="text"
              placeholder="উদাহরণ: 309453..."
              value={searchSid}
              onChange={(e) =&gt; setSearchSid(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            /&gt;
            {searchSid &amp;&amp; (
              &lt;button
                onClick={() =&gt; setSearchSid('')}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium"
              &gt;
                ক্লিয়ার
              &lt;/button&gt;
            )}
          &lt;/div&gt;
        &lt;/div&gt;

        {error &amp;&amp; (
          &lt;div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm"&gt;
            {error}
          &lt;/div&gt;
        )}

        {/* Customers Table */}
        &lt;div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto"&gt;
          &lt;table className="w-full text-left border-collapse"&gt;
            &lt;thead&gt;
              &lt;tr className="bg-slate-100 border-b border-slate-200 text-xs uppercase text-slate-600"&gt;
                &lt;th className="py-3 px-4"&gt;SID&lt;/th&gt;
                &lt;th className="py-3 px-4"&gt;কাস্টমারের নাম&lt;/th&gt;
                &lt;th className="py-3 px-4"&gt;এলাকা ও ফোন&lt;/th&gt;
                &lt;th className="py-3 px-4"&gt;রাউটার মডেল&lt;/th&gt;
                &lt;th className="py-3 px-4"&gt;রিমোট রাউটার লিঙ্ক&lt;/th&gt;
                &lt;th className="py-3 px-4 text-right"&gt;অ্যাকশন&lt;/th&gt;
              &lt;/tr&gt;
            &lt;/thead&gt;
            &lt;tbody className="divide-y divide-slate-200 text-sm"&gt;
              {loading ? (
                &lt;tr&gt;
                  &lt;td colSpan={6} className="py-8 text-center text-slate-500"&gt;লোড হচ্ছে...&lt;/td&gt;
                &lt;/tr&gt;
              ) : customers.length === 0 ? (
                &lt;tr&gt;
                  &lt;td colSpan={6} className="py-8 text-center text-slate-500"&gt;কোনো কাস্টমার পাওয়া যায়নি&lt;/td&gt;
                &lt;/tr&gt;
              ) : (
                customers.map((c) =&gt; {
                  const routerUrl = `${c.protocol || 'http'}://${c.remote_ip}:${c.management_port || 8080}`;
                  return (
                    &lt;tr key={c.id} className="hover:bg-slate-50"&gt;
                      &lt;td className="py-3 px-4 font-semibold text-blue-700"&gt;{c.sid}&lt;/td&gt;
                      &lt;td className="py-3 px-4"&gt;
                        &lt;div className="font-medium"&gt;{c.customer_name}&lt;/div&gt;
                        {c.onu_mac &amp;&amp; &lt;div className="text-xs text-slate-500"&gt;MAC: {c.onu_mac}&lt;/div&gt;}
                      &lt;/td&gt;
                      &lt;td className="py-3 px-4"&gt;
                        &lt;div&gt;{c.area || '-'}&lt;/div&gt;
                        &lt;div className="text-xs text-slate-500"&gt;{c.phone || '-'}&lt;/div&gt;
                      &lt;/td&gt;
                      &lt;td className="py-3 px-4"&gt;{c.router_model}&lt;/td&gt;
                      &lt;td className="py-3 px-4"&gt;
                        &lt;a
                          href={routerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 px-3 py-1 rounded-md font-mono text-xs font-medium"
                        &gt;
                          {c.remote_ip}:{c.management_port} ↗
                        &lt;/a&gt;
                      &lt;/td&gt;
                      &lt;td className="py-3 px-4 text-right"&gt;
                        &lt;button
                          onClick={() =&gt; openEditModal(c)}
                          className="text-blue-600 hover:text-blue-800 font-medium text-xs bg-blue-50 px-3 py-1.5 rounded-md"
                        &gt;
                          এডিট করুন
                        &lt;/button&gt;
                      &lt;/td&gt;
                    &lt;/tr&gt;
                  );
                })
              )}
            &lt;/tbody&gt;
          &lt;/table&gt;
        &lt;/div&gt;

        {/* Add / Edit Modal */}
        {isModalOpen &amp;&amp; (
          &lt;div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"&gt;
            &lt;div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto"&gt;
              &lt;h2 className="text-lg font-bold mb-4"&gt;
                {editingCustomer ? `কাস্টমার তথ্য এডিট (SID: ${editingCustomer.sid})` : 'নতুন কাস্টমার যোগ করুন'}
              &lt;/h2&gt;
              &lt;form onSubmit={handleSubmit} className="space-y-3 text-sm"&gt;
                &lt;div className="grid grid-cols-2 gap-3"&gt;
                  &lt;div&gt;
                    &lt;label className="block font-medium mb-1"&gt;SID *&lt;/label&gt;
                    &lt;input
                      required
                      type="text"
                      value={formData.sid}
                      onChange={(e) =&gt; setFormData({ ...formData, sid: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2"
                    /&gt;
                  &lt;/div&gt;
                  &lt;div&gt;
                    &lt;label className="block font-medium mb-1"&gt;কাস্টমারের নাম *&lt;/label&gt;
                    &lt;input
                      required
                      type="text"
                      value={formData.customer_name}
                      onChange={(e) =&gt; setFormData({ ...formData, customer_name: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2"
                    /&gt;
                  &lt;/div&gt;
                &lt;/div&gt;

                &lt;div className="grid grid-cols-2 gap-3"&gt;
                  &lt;div&gt;
                    &lt;label className="block font-medium mb-1"&gt;এলাকা&lt;/label&gt;
                    &lt;input
                      type="text"
                      value={formData.area}
                      onChange={(e) =&gt; setFormData({ ...formData, area: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2"
                    /&gt;
                  &lt;/div&gt;
                  &lt;div&gt;
                    &lt;label className="block font-medium mb-1"&gt;ফোন নম্বর&lt;/label&gt;
                    &lt;input
                      type="text"
                      value={formData.phone}
                      onChange={(e) =&gt; setFormData({ ...formData, phone: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2"
                    /&gt;
                  &lt;/div&gt;
                &lt;/div&gt;

                &lt;div className="grid grid-cols-2 gap-3"&gt;
                  &lt;div&gt;
                    &lt;label className="block font-medium mb-1"&gt;PPPoE Password&lt;/label&gt;
                    &lt;input
                      type="text"
                      value={formData.pppoe_pass}
                      onChange={(e) =&gt; setFormData({ ...formData, pppoe_pass: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2"
                    /&gt;
                  &lt;/div&gt;
                  &lt;div&gt;
                    &lt;label className="block font-medium mb-1"&gt;ONU MAC&lt;/label&gt;
                    &lt;input
                      type="text"
                      value={formData.onu_mac}
                      onChange={(e) =&gt; setFormData({ ...formData, onu_mac: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2"
                    /&gt;
                  &lt;/div&gt;
                &lt;/div&gt;

                &lt;div&gt;
                  &lt;label className="block font-medium mb-1"&gt;রাউটার মডেল&lt;/label&gt;
                  &lt;input
                    type="text"
                    value={formData.router_model}
                    onChange={(e) =&gt; setFormData({ ...formData, router_model: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2"
                  /&gt;
                &lt;/div&gt;

                &lt;div className="grid grid-cols-3 gap-3"&gt;
                  &lt;div&gt;
                    &lt;label className="block font-medium mb-1"&gt;প্রোটোকল&lt;/label&gt;
                    &lt;select
                      value={formData.protocol}
                      onChange={(e) =&gt; setFormData({ ...formData, protocol: e.target.value as 'http' | 'https' })}
                      className="w-full border rounded-lg px-3 py-2"
                    &gt;
                      &lt;option value="http"&gt;http&lt;/option&gt;
                      &lt;option value="https"&gt;https&lt;/option&gt;
                    &lt;/select&gt;
                  &lt;/div&gt;
                  &lt;div&gt;
                    &lt;label className="block font-medium mb-1"&gt;Remote IP *&lt;/label&gt;
                    &lt;input
                      required
                      type="text"
                      placeholder="10.20.14.119"
                      value={formData.remote_ip}
                      onChange={(e) =&gt; setFormData({ ...formData, remote_ip: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2"
                    /&gt;
                  &lt;/div&gt;
                  &lt;div&gt;
                    &lt;label className="block font-medium mb-1"&gt;Port *&lt;/label&gt;
                    &lt;input
                      required
                      type="number"
                      value={formData.management_port}
                      onChange={(e) =&gt; setFormData({ ...formData, management_port: Number(e.target.value) })}
                      className="w-full border rounded-lg px-3 py-2"
                    /&gt;
                  &lt;/div&gt;
                &lt;/div&gt;

                &lt;div className="flex justify-end gap-2 pt-4"&gt;
                  &lt;button
                    type="button"
                    onClick={() =&gt; setIsModalOpen(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg font-medium"
                  &gt;
                    বাতিল
                  &lt;/button&gt;
                  &lt;button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
                  &gt;
                    সংরক্ষণ করুন
                  &lt;/button&gt;
                &lt;/div&gt;
              &lt;/form&gt;
            &lt;/div&gt;
          &lt;/div&gt;
        )}
      &lt;/div&gt;
    &lt;/main&gt;
  );
}
