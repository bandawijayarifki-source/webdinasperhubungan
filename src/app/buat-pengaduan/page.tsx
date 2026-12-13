"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  LocateFixed,
  Lock,
  MapPin,
  Navigation,
  Radio,
  Save,
  Search,
  Send,
  Share2,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { BandarLampungMap } from "@/components/BandarLampungMap";
import {
  BANDAR_LAMPUNG_KECAMATAN,
  BANDAR_LAMPUNG_LANDMARKS,
} from "@/lib/constants";
import { Category, CitizenUser, LocationSource } from "@/lib/types";

interface DraftMediaItem {
  file_name: string;
  data_url: string;
  mime_type: string;
  file_size: number;
}

interface PlaceSuggestion {
  id: string;
  title: string;
  subtitle: string;
  kecamatan: string;
  lat: number;
  lng: number;
  source: "landmark" | "osm";
}

function findNearestKecamatanName(lat: number, lng: number): string {
  let nearest = BANDAR_LAMPUNG_KECAMATAN[0];
  let bestDist = Number.POSITIVE_INFINITY;
  for (const k of BANDAR_LAMPUNG_KECAMATAN) {
    const d = Math.hypot(k.lat - lat, k.lng - lng);
    if (d < bestDist) {
      bestDist = d;
      nearest = k;
    }
  }
  return nearest.name;
}

function parseSharedCoordsOrUrl(input: string): { lat: number; lng: number } | null {
  const trimmed = input.trim();
  const atMatch = trimmed.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (atMatch) {
    return { lat: Number(atMatch[1]), lng: Number(atMatch[2]) };
  }
  const qMatch = trimmed.match(/[?&](?:q|ll|query)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i);
  if (qMatch) {
    return { lat: Number(qMatch[1]), lng: Number(qMatch[2]) };
  }
  const rawMatch = trimmed.match(/^(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)$/);
  if (rawMatch) {
    return { lat: Number(rawMatch[1]), lng: Number(rawMatch[2]) };
  }
  return null;
}

const DRAFT_KEY = "laporparkir_bl_draft_v1";

async function compressImageFile(file: File): Promise<DraftMediaItem> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1080;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas gagal."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL("image/jpeg", 0.78);
        resolve({
          file_name: file.name,
          data_url: compressed,
          mime_type: "image/jpeg",
          file_size: Math.round((compressed.length * 3) / 4),
        });
      };
      img.onerror = () => reject(new Error("Berkas gambar tidak dapat dibaca."));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Gagal membaca berkas."));
    reader.readAsDataURL(file);
  });
}

function BuatPengaduanContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedCategory = searchParams.get("category") || "";

  const [user, setUser] = useState<CitizenUser | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [authChecking, setAuthChecking] = useState(true);

  const [categoryId, setCategoryId] = useState(preselectedCategory || "cat-parkir-liar");
  const [media, setMedia] = useState<DraftMediaItem[]>([]);
  const [description, setDescription] = useState("");
  const [incidentTime, setIncidentTime] = useState("2026-12-05T09:30");
  const [privacyLevel, setPrivacyLevel] = useState<"public" | "private">("public");
  const [kecamatan, setKecamatan] = useState("Tanjung Karang Pusat");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState(-5.4201);
  const [longitude, setLongitude] = useState(105.258);
  const [locationSource, setLocationSource] = useState<LocationSource>("manual_pin");
  const [locationAccuracy, setLocationAccuracy] = useState<number | null>(null);
  const [locationSharedAt, setLocationSharedAt] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [isLiveTracking, setIsLiveTracking] = useState(false);
  const [locationFeedback, setLocationFeedback] = useState<{
    type: "ok" | "warn";
    text: string;
  } | null>(null);
  const [copiedSherlok, setCopiedSherlok] = useState(false);
  const [placeQuery, setPlaceQuery] = useState("");
  const [placeResults, setPlaceResults] = useState<PlaceSuggestion[]>([]);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const [showPlaceDropdown, setShowPlaceDropdown] = useState(false);
  const [selectedPlaceName, setSelectedPlaceName] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const [truthConfirmed, setTruthConfirmed] = useState(false);

  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdTicket, setCreatedTicket] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me").then((r) => r.json()),
      fetch("/api/stats").then((r) => r.json()),
    ]).then(([authData, statsData]) => {
      if (!authData.user) {
        router.replace("/login?next=/buat-pengaduan");
        return;
      }
      if (!authData.user.profile_completed) {
        router.replace("/daftar?next=/buat-pengaduan");
        return;
      }
      setUser(authData.user);
      setCategories(statsData.categories || []);
      setAuthChecking(false);

      // Restore draft if available
      try {
        const raw = localStorage.getItem(DRAFT_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (!preselectedCategory && parsed.categoryId) setCategoryId(parsed.categoryId);
          if (parsed.description) setDescription(parsed.description);
          if (parsed.incidentTime) setIncidentTime(parsed.incidentTime);
          if (parsed.kecamatan) setKecamatan(parsed.kecamatan);
          if (parsed.address) setAddress(parsed.address);
          if (typeof parsed.latitude === "number") setLatitude(parsed.latitude);
          if (typeof parsed.longitude === "number") setLongitude(parsed.longitude);
          if (parsed.locationSource === "sherlok_gps") setLocationSource("sherlok_gps");
          if (typeof parsed.locationAccuracy === "number") setLocationAccuracy(parsed.locationAccuracy);
          if (typeof parsed.locationSharedAt === "string") setLocationSharedAt(parsed.locationSharedAt);
          if (parsed.privacyLevel) setPrivacyLevel(parsed.privacyLevel);
          if (Array.isArray(parsed.media)) setMedia(parsed.media);
          setDraftSavedAt("Dipulihkan dari draf tersimpan");
        }
      } catch {
        // ignore storage errors
      }
    });
  }, [preselectedCategory, router]);

  useEffect(() => {
    if (authChecking || createdTicket) return;
    const payload = {
      categoryId,
      description,
      incidentTime,
      kecamatan,
      address,
      latitude,
      longitude,
      locationSource,
      locationAccuracy,
      locationSharedAt,
      privacyLevel,
      media: media.slice(0, 5),
    };
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
      setDraftSavedAt(
        `Draf tersimpan (${new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        })})`
      );
    } catch {
      // ignore quota limits
    }
  }, [
    authChecking,
    createdTicket,
    categoryId,
    description,
    incidentTime,
    kecamatan,
    address,
    latitude,
    longitude,
    locationSource,
    locationAccuracy,
    locationSharedAt,
    privacyLevel,
    media,
  ]);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && typeof navigator !== "undefined" && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const q = placeQuery.trim();
    if (q.length < 2) {
      setPlaceResults([]);
      setSearchingPlaces(false);
      return;
    }

    const qLower = q.toLowerCase();
    const localMatches: PlaceSuggestion[] = [
      ...BANDAR_LAMPUNG_LANDMARKS.filter(
        (lm) =>
          lm.label.toLowerCase().includes(qLower) || lm.kecamatan.toLowerCase().includes(qLower)
      ).map((lm, idx) => ({
        id: `lm-${idx}`,
        title: lm.label,
        subtitle: `Kec. ${lm.kecamatan}, Kota Bandar Lampung`,
        kecamatan: lm.kecamatan,
        lat: lm.lat,
        lng: lm.lng,
        source: "landmark" as const,
      })),
      ...BANDAR_LAMPUNG_KECAMATAN.filter(
        (k) =>
          k.name.toLowerCase().includes(qLower) || k.corridors.toLowerCase().includes(qLower)
      ).map((k) => ({
        id: `kec-${k.name}`,
        title: `Kec. ${k.name}`,
        subtitle: k.corridors,
        kecamatan: k.name,
        lat: k.lat,
        lng: k.lng,
        source: "landmark" as const,
      })),
    ].slice(0, 5);

    setPlaceResults(localMatches);

    const parsedCoords = parseSharedCoordsOrUrl(q);
    if (parsedCoords) {
      const nearestKec = findNearestKecamatanName(parsedCoords.lat, parsedCoords.lng);
      setPlaceResults([
        {
          id: "parsed-coords",
          title: `Titik Share Lokasi (${parsedCoords.lat.toFixed(5)}, ${parsedCoords.lng.toFixed(5)})`,
          subtitle: `Terdeteksi di sekitar Kec. ${nearestKec}, Bandar Lampung`,
          kecamatan: nearestKec,
          lat: Number(parsedCoords.lat.toFixed(6)),
          lng: Number(parsedCoords.lng.toFixed(6)),
          source: "landmark",
        },
        ...localMatches,
      ]);
      setSearchingPlaces(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearchingPlaces(true);
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
          `${q} Bandar Lampung`
        )}&viewbox=105.12,-5.30,105.40,-5.55&bounded=1&countrycodes=id&accept-language=id&limit=6`;
        const res = await fetch(url, { signal: controller.signal });
        if (res.ok) {
          const rows = (await res.json()) as Array<{
            place_id: number;
            name?: string;
            display_name: string;
            lat: string;
            lon: string;
          }>;
          const osmMatches: PlaceSuggestion[] = rows.map((row) => {
            const lat = Number(Number(row.lat).toFixed(6));
            const lng = Number(Number(row.lon).toFixed(6));
            const parts = row.display_name.split(",").map((s) => s.trim());
            const title = row.name || parts[0] || q;
            const subtitle = parts.slice(1, 4).join(", ") || "Kota Bandar Lampung";
            return {
              id: `osm-${row.place_id}`,
              title,
              subtitle,
              kecamatan: findNearestKecamatanName(lat, lng),
              lat,
              lng,
              source: "osm",
            };
          });
          setPlaceResults([...localMatches, ...osmMatches].slice(0, 8));
        }
      } catch {
        // Keep local landmark matches when offline or aborted
      } finally {
        setSearchingPlaces(false);
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [placeQuery]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setError(null);
    const remaining = 5 - media.length;
    if (remaining <= 0) {
      setError("Maksimal 5 foto per laporan.");
      return;
    }

    const nextItems: DraftMediaItem[] = [];
    for (const file of files.slice(0, remaining)) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setError("Hanya foto berformat JPG, PNG, atau WEBP yang diperbolehkan.");
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError(`Ukuran file ${file.name} melebihi 5 MB.`);
        continue;
      }
      try {
        const compressed = await compressImageFile(file);
        nextItems.push(compressed);
      } catch {
        setError(`Gagal memproses foto ${file.name}.`);
      }
    }
    setMedia((prev) => [...prev, ...nextItems]);
    e.target.value = "";
  };

  const stopLiveTracking = () => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsLiveTracking(false);
  };

  const applyGpsPosition = async (pos: GeolocationPosition) => {
    const lat = Number(pos.coords.latitude.toFixed(6));
    const lng = Number(pos.coords.longitude.toFixed(6));
    const acc = Math.max(1, Math.round(pos.coords.accuracy || 15));
    const sharedAt = new Date().toISOString();

    setLatitude(lat);
    setLongitude(lng);
    setLocationSource("sherlok_gps");
    setLocationAccuracy(acc);
    setLocationSharedAt(sharedAt);
    setError(null);

    const inBandarLampung = lat > -5.55 && lat < -5.30 && lng > 105.12 && lng < 105.40;
    if (inBandarLampung) {
      let nearest = BANDAR_LAMPUNG_KECAMATAN[0];
      let bestDist = Number.POSITIVE_INFINITY;
      for (const k of BANDAR_LAMPUNG_KECAMATAN) {
        const d = Math.hypot(k.lat - lat, k.lng - lng);
        if (d < bestDist) {
          bestDist = d;
          nearest = k;
        }
      }
      setKecamatan(nearest.name);
      setLocationFeedback({
        type: "ok",
        text: `Sherlok langsung terkunci di Kec. ${nearest.name} (akurasi ±${acc} m). Titik GPS siap dilihat admin Dishub.`,
      });
    } else {
      setLocationFeedback({
        type: "warn",
        text: `Titik GPS langsung terbaca (${lat}, ${lng} • ±${acc} m) di luar batas koordinat default Bandar Lampung—koordinat asli tetap dibagikan ke Dishub.`,
      });
    }

    // Best-effort reverse geocode so address is filled automatically when empty
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 3500);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=id`,
        { signal: controller.signal }
      );
      window.clearTimeout(timer);
      if (res.ok) {
        const geo = await res.json();
        const road =
          geo?.address?.road ||
          geo?.address?.pedestrian ||
          geo?.address?.suburb ||
          geo?.address?.village;
        const area = geo?.address?.city_district || geo?.address?.suburb;
        const formatted = [road, area].filter(Boolean).join(", ") || geo?.display_name;
        if (formatted) {
          setAddress((prev) => (prev.trim() ? prev : String(formatted).slice(0, 140)));
        }
      }
    } catch {
      // Ignore reverse-geocode errors when offline or rate-limited
    }
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setError("Peramban Anda tidak mendukung fitur Sherlok / geolokasi.");
      return;
    }
    setLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await applyGpsPosition(pos);
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        const msg =
          err.code === 1
            ? "Izin lokasi ditolak di browser. Aktifkan izin lokasi (GPS) untuk melakukan Sherlok Langsung, atau pilih titik di peta."
            : "Gagal mendeteksi lokasi GPS saat ini. Pastikan GPS aktif atau pilih titik langsung pada peta.";
        setError(msg);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleToggleLiveTracking = () => {
    if (!navigator.geolocation) {
      setError("Peramban Anda tidak mendukung pemantauan lokasi live.");
      return;
    }
    if (isLiveTracking) {
      stopLiveTracking();
      return;
    }
    setLocating(true);
    setError(null);
    setIsLiveTracking(true);
    watchIdRef.current = navigator.geolocation.watchPosition(
      async (pos) => {
        await applyGpsPosition(pos);
        setLocating(false);
      },
      () => {
        setLocating(false);
        stopLiveTracking();
        setError("Pemantauan Sherlok Live terhenti karena sinyal/izin lokasi tidak tersedia.");
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleCopySherlokLink = async () => {
    const link = `https://www.google.com/maps?q=${latitude},${longitude}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedSherlok(true);
      window.setTimeout(() => setCopiedSherlok(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const reverseFillAddress = async (lat: number, lng: number, forceFill = false) => {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 3500);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=id`,
        { signal: controller.signal }
      );
      window.clearTimeout(timer);
      if (res.ok) {
        const geo = await res.json();
        const road =
          geo?.address?.road ||
          geo?.address?.pedestrian ||
          geo?.address?.amenity ||
          geo?.address?.suburb ||
          geo?.address?.village;
        const area = geo?.address?.city_district || geo?.address?.suburb;
        const formatted = [road, area].filter(Boolean).join(", ") || geo?.display_name;
        if (formatted) {
          const cleanLabel = String(formatted).slice(0, 140);
          setSelectedPlaceName(cleanLabel);
          setAddress((prev) => (forceFill || !prev.trim() ? cleanLabel : prev));
        }
      }
    } catch {
      // Ignore reverse-geocode errors when offline or rate-limited
    }
  };

  const handleSelectPlace = (place: PlaceSuggestion) => {
    stopLiveTracking();
    setLatitude(place.lat);
    setLongitude(place.lng);
    setKecamatan(place.kecamatan);
    setAddress(place.title);
    setSelectedPlaceName(place.title);
    setPlaceQuery(place.title);
    setShowPlaceDropdown(false);
    setLocationSource("manual_pin");
    setLocationAccuracy(null);
    setLocationSharedAt(new Date().toISOString());
    setLocationFeedback({
      type: "ok",
      text: `Share Lokasi tempat terpilih: ${place.title} (Kec. ${place.kecamatan}).`,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category_id: categoryId,
          description,
          incident_time: incidentTime,
          kecamatan,
          address,
          latitude,
          longitude,
          location_source: locationSource,
          location_accuracy_m: locationAccuracy ?? undefined,
          location_shared_at: locationSharedAt ?? undefined,
          privacy_level: privacyLevel,
          truth_confirmed: truthConfirmed,
          media,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim pengaduan.");
      } else {
        localStorage.removeItem(DRAFT_KEY);
        setCreatedTicket(data.complaint.ticket_number);
      }
    } catch {
      setError("Koneksi gagal saat mengirim pengaduan.");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCategoryName =
    categories.find((c) => c.id === categoryId)?.name || "Parkir Liar & Bahu Jalan";

  if (authChecking) {
    return (
      <div className="min-h-screen flex flex-col">
        <PublicHeader />
        <main className="flex-1 flex items-center justify-center text-sm text-slate-500">
          Memeriksa sesi akun pelapor...
        </main>
        <PublicFooter />
      </div>
    );
  }

  if (createdTicket) {
    return (
      <div className="min-h-screen flex flex-col">
        <PublicHeader />
        <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-12">
          <div className="bg-white rounded-2xl border border-emerald-200 shadow-sm p-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-[#21865B] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#21865B]">
                Laporan Berhasil Dikirim
              </span>
              <h1 className="text-2xl font-extrabold text-[#173B67] mt-1">
                Terima Kasih, Pengaduan Anda Tercatat
              </h1>
              <p className="text-sm text-slate-600 mt-2">
                Simpan nomor laporan unik di bawah ini untuk memantau setiap tahapan verifikasi dan
                tindak lanjut oleh Dinas Perhubungan Kota Bandar Lampung.
              </p>
            </div>

            <div className="rounded-2xl bg-[#EAF3FB] border border-blue-200 p-5">
              <div className="text-xs text-slate-500 font-semibold">Nomor Laporan Pengaduan</div>
              <div className="text-3xl font-extrabold text-[#173B67] tracking-wide mt-1">
                {createdTicket}
              </div>
              <div className="mt-2 text-xs text-slate-600">
                Kategori: <strong>{selectedCategoryName}</strong> • Kec. {kecamatan}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                href={`/lacak?ticket=${encodeURIComponent(createdTicket)}`}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#173B67] hover:bg-[#245A91] text-white font-bold text-sm"
              >
                <span>Lacak Laporan Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/profil"
                className="px-5 py-3 rounded-xl border border-slate-300 text-[#173B67] font-bold text-sm hover:bg-slate-50"
              >
                Lihat Riwayat Saya
              </Link>
            </div>
          </div>
        </main>
        <PublicFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#173B67]">
              Formulir Buat Pengaduan
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Lengkapi detail kejadian di bawah ini. Draf laporan tersimpan otomatis untuk akun
              Anda.
            </p>
          </div>
          {user && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#173B67]">
              <UserCheck className="w-4 h-4 text-[#21865B]" />
              <span>Pelapor: {user.nama}</span>
            </div>
          )}
        </div>

        {/* Step Indicator */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { n: 1, label: "Kategori & Foto", active: true },
            { n: 2, label: "Deskripsi & Waktu", active: description.length >= 20 },
            { n: 3, label: "Titik Lokasi Peta", active: address.length >= 5 },
            { n: 4, label: "Pratinjau & Kirim", active: truthConfirmed },
          ].map((s) => (
            <div
              key={s.n}
              className={`rounded-xl border px-4 py-2.5 flex items-center gap-2.5 text-xs font-bold ${
                s.active
                  ? "bg-white border-blue-200 text-[#173B67]"
                  : "bg-slate-100/80 border-slate-200 text-slate-500"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                  s.active ? "bg-[#173B67] text-[#F2C230]" : "bg-slate-300 text-white"
                }`}
              >
                {s.n}
              </span>
              <span>{s.label}</span>
            </div>
          ))}
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-[#C43D3D]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Form Sections */}
          <div className="lg:col-span-8 space-y-6">
            {/* Section 1 */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="text-base font-bold text-[#173B67]">1. Kategori &amp; Bukti Foto</h2>

              <div>
                <label className="block text-xs font-bold text-[#173B67] mb-1.5">
                  Kategori Pengaduan (ADU-01) *
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white font-medium text-[#173B67]"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#173B67] mb-1.5">
                  Foto Bukti Lapangan (Minimal 1, Maksimal 5 Foto) *
                </label>
                <label className="block rounded-xl border-2 border-dashed border-blue-200 bg-[#EAF3FB]/40 hover:bg-[#EAF3FB]/70 p-5 text-center cursor-pointer transition-colors">
                  <Camera className="w-7 h-7 text-[#245A91] mx-auto mb-2" />
                  <div className="text-sm font-bold text-[#173B67]">
                    Pilih atau tarik foto ke sini (JPG/PNG, maks 5 MB/foto)
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Kompresi otomatis aktif. Hindari memotret wajah atau data pribadi sensitif.
                  </p>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {media.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                    {media.map((m, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 rounded-xl border border-slate-200 bg-[#F4F6F8] p-2.5"
                      >
                        <img
                          src={m.data_url}
                          alt={m.file_name}
                          className="w-16 h-12 rounded-lg object-cover shrink-0 border border-slate-200"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-[#173B67] truncate">
                            {m.file_name}
                          </div>
                          <div className="text-[11px] text-[#21865B] font-semibold">
                            {(m.file_size / 1024).toFixed(0)} KB • Siap
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setMedia((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#C43D3D] hover:bg-red-50 cursor-pointer"
                          aria-label={`Hapus ${m.file_name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Section 2 */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="text-base font-bold text-[#173B67]">
                2. Deskripsi &amp; Waktu Kejadian
              </h2>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-[#173B67]">Uraian Kejadian *</label>
                  <span
                    className={`text-xs font-semibold ${
                      description.length < 20 ? "text-amber-700" : "text-[#21865B]"
                    }`}
                  >
                    {description.length} / 1.000 karakter
                  </span>
                </div>
                <textarea
                  rows={4}
                  maxLength={1000}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Contoh: Terdapat beberapa kendaraan roda empat parkir berlapis di bahu Jalan Radin Intan dekat rambu larangan parkir sehingga menyempitkan lajur kiri menuju Bundaran Adipura."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm leading-relaxed"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Minimal 20 karakter, maksimal 1.000 karakter.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-bold text-[#173B67] mb-1.5">
                    Tanggal &amp; Waktu Kejadian *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={incidentTime}
                    onChange={(e) => setIncidentTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-[#F4F6F8] p-3.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={privacyLevel === "private"}
                    onChange={(e) => setPrivacyLevel(e.target.checked ? "private" : "public")}
                    className="mt-0.5 w-4 h-4 accent-[#173B67]"
                  />
                  <div>
                    <div className="text-xs font-bold text-[#173B67] flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5 text-[#245A91]" />
                      Sembunyikan Identitas di Publik
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5">
                      Data pelapor hanya terlihat oleh Super Admin Dishub.
                    </div>
                  </div>
                </label>
              </div>
            </section>

            {/* Section 3 */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#173B67] flex items-center gap-2">
                    <Share2 className="w-4 h-4 text-[#245A91]" />
                    <span>3. Share Lokasi Kejadian (Pilih Tempat)</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Cari dan pilih langsung nama tempat kejadian, klik titik pada peta, atau
                    gunakan <strong>Share Lokasi Saya (GPS)</strong> saat di lokasi.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleUseMyLocation}
                    disabled={locating}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-bold cursor-pointer shadow-2xs disabled:opacity-70"
                  >
                    <LocateFixed className="w-3.5 h-3.5" />
                    <span>{locating ? "Mengambil GPS..." : "Share Lokasi Saya (GPS)"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleLiveTracking}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                      isLiveTracking
                        ? "bg-emerald-50 border-emerald-300 text-[#21865B]"
                        : "bg-[#EAF3FB] border-blue-200 text-[#173B67] hover:bg-blue-100"
                    }`}
                  >
                    <Radio className={`w-3.5 h-3.5 ${isLiveTracking ? "animate-pulse" : ""}`} />
                    <span>{isLiveTracking ? "Share Live Aktif" : "Pantau Live"}</span>
                  </button>
                </div>
              </div>

              {/* Cari & Pilih Tempat Share Lokasi */}
              <div className="relative">
                <label className="block text-xs font-bold text-[#173B67] mb-1.5">
                  Cari &amp; Pilih Tempat Kejadian (atau tempel link Google Maps / koordinat)
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={placeQuery}
                    onFocus={() => setShowPlaceDropdown(true)}
                    onChange={(e) => {
                      setPlaceQuery(e.target.value);
                      setShowPlaceDropdown(true);
                    }}
                    placeholder="Contoh: Pasar Bambu Kuning, Mall Boemi Kedaton, Jl. Radin Intan, Terminal Rajabasa..."
                    className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-blue-200 bg-[#EAF3FB]/35 text-sm text-[#173B67] focus:border-[#245A91] focus:bg-white focus:outline-none"
                  />
                  {placeQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setPlaceQuery("");
                        setPlaceResults([]);
                        setShowPlaceDropdown(false);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      aria-label="Hapus pencarian tempat"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {showPlaceDropdown && (placeResults.length > 0 || searchingPlaces) && (
                  <div className="absolute z-30 left-0 right-0 mt-1.5 bg-white rounded-xl border border-slate-200 shadow-lg max-h-64 overflow-y-auto divide-y divide-slate-100">
                    {searchingPlaces && (
                      <div className="px-4 py-2.5 text-xs text-slate-500">
                        Mencari lokasi di Bandar Lampung...
                      </div>
                    )}
                    {placeResults.map((place) => (
                      <button
                        key={place.id}
                        type="button"
                        onClick={() => handleSelectPlace(place)}
                        className="w-full px-4 py-2.5 flex items-start justify-between gap-3 text-left hover:bg-[#EAF3FB]/70 transition-colors cursor-pointer"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <Navigation className="w-4 h-4 text-[#1A73E8] shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-bold text-[#173B67] truncate">
                              {place.title}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {place.subtitle}
                            </div>
                          </div>
                        </div>
                        <span className="shrink-0 text-[11px] font-bold text-[#245A91] bg-[#EAF3FB] px-2 py-0.5 rounded-md">
                          Pilih Tempat
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {locationFeedback && (
                <div
                  className={`rounded-xl px-4 py-2.5 text-xs font-medium border flex items-start gap-2 ${
                    locationFeedback.type === "ok"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                      : "bg-amber-50 border-amber-200 text-amber-950"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#21865B]" />
                  <span>{locationFeedback.text}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#173B67] mb-1.5">
                    Kecamatan *
                  </label>
                  <select
                    required
                    value={kecamatan}
                    onChange={(e) => {
                      const val = e.target.value;
                      setKecamatan(val);
                      const found = BANDAR_LAMPUNG_KECAMATAN.find((k) => k.name === val);
                      if (found) {
                        stopLiveTracking();
                        setLatitude(found.lat);
                        setLongitude(found.lng);
                        setLocationSource("manual_pin");
                        setLocationAccuracy(null);
                        setLocationSharedAt(new Date().toISOString());
                        setSelectedPlaceName(`Kec. ${found.name}`);
                        setLocationFeedback(null);
                      }
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {BANDAR_LAMPUNG_KECAMATAN.map((k) => (
                      <option key={k.name} value={k.name}>
                        {k.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#173B67] mb-1.5">
                    Alamat / Patokan Tempat Kejadian *
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Contoh: Jl. Radin Intan (depan pertokoan dekat Bundaran Adipura)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-[#173B67] mb-1.5">
                  Pilih Cepat Tempat / Ruas Jalan Populer Bandar Lampung
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {BANDAR_LAMPUNG_LANDMARKS.map((lm) => {
                    const isPicked = selectedPlaceName === lm.label;
                    return (
                      <button
                        key={lm.label}
                        type="button"
                        onClick={() => {
                          stopLiveTracking();
                          setKecamatan(lm.kecamatan);
                          setLatitude(lm.lat);
                          setLongitude(lm.lng);
                          setLocationSource("manual_pin");
                          setLocationAccuracy(null);
                          setLocationSharedAt(new Date().toISOString());
                          setSelectedPlaceName(lm.label);
                          setAddress(lm.label);
                          setPlaceQuery(lm.label);
                          setShowPlaceDropdown(false);
                          setLocationFeedback({
                            type: "ok",
                            text: `Share Lokasi tempat dipilih: ${lm.label} (Kec. ${lm.kecamatan}).`,
                          });
                        }}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                          isPicked
                            ? "bg-[#173B67] text-white border-[#173B67]"
                            : "bg-[#F4F6F8] hover:bg-[#EAF3FB] border-slate-200 text-[#173B67]"
                        }`}
                      >
                        {lm.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <BandarLampungMap
                mode="picker"
                pickedLat={latitude}
                pickedLng={longitude}
                isLiveShare={locationSource === "sherlok_gps"}
                accuracyMeters={locationAccuracy}
                onRequestLiveShare={handleUseMyLocation}
                liveShareLoading={locating}
                onPickCoordinate={(lat, lng, nearestKec) => {
                  stopLiveTracking();
                  setLatitude(lat);
                  setLongitude(lng);
                  setKecamatan(nearestKec);
                  setLocationSource("manual_pin");
                  setLocationAccuracy(null);
                  setLocationSharedAt(new Date().toISOString());
                  setLocationFeedback({
                    type: "ok",
                    text: `Titik Share Lokasi dipilih di peta (Kec. ${nearestKec}: ${lat}, ${lng}).`,
                  });
                  void reverseFillAddress(lat, lng, true);
                }}
              />

              <div className="rounded-xl bg-[#F4F6F8] border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="space-y-0.5">
                  <div className="text-slate-700 flex flex-wrap items-center gap-1.5">
                    <MapPin
                      className={`w-4 h-4 ${
                        locationSource === "sherlok_gps" ? "text-[#1A73E8]" : "text-[#C43D3D]"
                      }`}
                    />
                    {locationSource === "sherlok_gps" ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-100 text-[#1A73E8] font-bold text-[11px]">
                        <Radio className="w-3 h-3" />
                        Share Lokasi GPS Langsung{locationAccuracy ? ` (±${locationAccuracy}m)` : ""}
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#EAF3FB] text-[#173B67] font-bold text-[11px]">
                        Share Lokasi Terpilih (Peta)
                      </span>
                    )}
                    <span>
                      {selectedPlaceName ? (
                        <>
                          <strong>{selectedPlaceName}</strong> •{" "}
                        </>
                      ) : null}
                      Kec. <strong>{kecamatan}</strong>, Kota Bandar Lampung
                    </span>
                  </div>
                  <div className="font-mono font-bold text-[#173B67] pl-5.5">
                    {latitude}, {longitude}
                    {locationSharedAt && (
                      <span className="font-sans font-normal text-slate-500 ml-2">
                        • Dibagikan pukul{" "}
                        {new Date(locationSharedAt).toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`https://www.google.com/maps?q=${latitude},${longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-[#173B67] font-bold hover:bg-slate-50"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#1A73E8]" />
                    <span>Buka Google Maps</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopySherlokLink}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-[#173B67] font-bold hover:bg-slate-50 cursor-pointer"
                  >
                    {copiedSherlok ? (
                      <Check className="w-3.5 h-3.5 text-[#21865B]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#245A91]" />
                    )}
                    <span>{copiedSherlok ? "Link Tersalin" : "Salin Share Lokasi"}</span>
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* Right Live Preview & Submit */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <h2 className="text-base font-bold text-[#173B67]">Pratinjau Laporan</h2>
                {draftSavedAt && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#21865B] bg-emerald-50 px-2 py-0.5 rounded-full">
                    <Save className="w-3 h-3" /> {draftSavedAt}
                  </span>
                )}
              </div>

              <div className="space-y-3 text-sm">
                <div>
                  <div className="text-xs text-slate-500">Kategori</div>
                  <div className="font-bold text-[#173B67]">{selectedCategoryName}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Share Lokasi Kejadian</div>
                  <div className="font-semibold text-[#263445]">
                    Kec. {kecamatan} — {address || "(belum diisi)"}
                  </div>
                  <div className="mt-1 text-[11px] font-semibold">
                    {locationSource === "sherlok_gps" ? (
                      <span className="text-[#1A73E8]">
                        Share Lokasi GPS ({latitude}, {longitude})
                      </span>
                    ) : (
                      <span className="text-slate-500">
                        Pin Tempat ({latitude}, {longitude})
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Foto Terlampir</div>
                  <div className="font-semibold text-[#263445]">{media.length} dari 5 foto</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Ringkasan</div>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-4">
                    {description || "Uraian kejadian akan tampil di sini saat Anda mengetik."}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-[#D98B16] shrink-0 mt-0.5" />
                <span>Bukan kanal darurat. Kecelakaan mendesak hubungi 112.</span>
              </div>

              <label className="flex items-start gap-2.5 pt-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={truthConfirmed}
                  onChange={(e) => setTruthConfirmed(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#173B67]"
                />
                <span className="text-xs text-[#263445] leading-relaxed">
                  Saya menyatakan laporan ini benar, bukan laporan palsu, dan bukan kondisi darurat.
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#173B67] hover:bg-[#245A91] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? "Mengirim Pengaduan..." : "Kirim Pengaduan"}</span>
              </button>
            </div>
          </aside>
        </form>
      </main>
      <PublicFooter />
    </div>
  );
}

export default function BuatPengaduanPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Memuat...</div>}>
      <BuatPengaduanContent />
    </Suspense>
  );
}

