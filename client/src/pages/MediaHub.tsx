import Footer from "@/components/Footer";
import { useState } from "react";
import NavBar from "@/components/NavBar";
import { motion } from "framer-motion";
import {
  Youtube,
  Instagram,
  Facebook,
  Music2,
  ExternalLink,
  Play,
  Globe,
  Users,
  Award,
  Camera,
  Heart,
  Share2,
} from "lucide-react";

const SOCIAL_LINKS = {
  instagram: "https://www.instagram.com/uone.international.academy/",
  facebook: "https://www.facebook.com/universaloneacademy",
  youtube: "https://www.youtube.com/@universalonemerida",
  tiktok: "https://www.tiktok.com/@universaloneacademy",
};

const YOUTUBE_CHANNEL_ID = "UCs80pAtj0eXIqgAKqdamFwA";

const STATS = [
  { icon: Globe, value: "10+", label: "Years of Excellence", color: "from-teal-500 to-emerald-500" },
  { icon: Users, value: "50+", label: "Countries Represented", color: "from-blue-500 to-cyan-500" },
  { icon: Award, value: "150K+", label: "Scholarship Dollars Awarded", color: "from-orange-500 to-amber-500" },
  { icon: Camera, value: "1000s", label: "Memories Captured", color: "from-purple-500 to-pink-500" },
];

const FEATURED_VIDEOS = [
  {
    id: "AYACPQM2ghE",
    title: "The Ultimate Gap Year for Athletes — Train, Compete, Transform",
    description: "Our international athletic gap year program in action across global training hubs.",
  },
  {
    id: "NDoIufMDfVY",
    title: "Universal One Concert — A Night to Remember",
    description: "Students from 50+ countries come together for a spectacular cultural celebration.",
  },
  {
    id: "wV6GTthizlM",
    title: "Master Your Skills with the SSL Book by Liota",
    description: "Our signature SSL (Structured Sequential Learning) method in action.",
  },
];

const SOCIAL_VISUAL_HIGHLIGHTS = {
  instagram: [
    { src: "/manus-storage/WhatsAppImage2026-06-23at9.05.07PM_b5b5963b.jpeg", alt: "UOIA educator with students on the Mérida campus", label: "Campus community" },
    { src: "/manus-storage/WhatsAppImage2026-06-22at2.58.23PM(1)_1d27fb78.jpeg", alt: "UOIA students creating with a hands-on classroom project", label: "Learning in action" },
    { src: "/manus-storage/uni1vday_4dbc8069.jpg", alt: "UOIA students celebrating a community event", label: "Student moments" },
  ],
  tiktok: [
    { src: "/manus-storage/740462135_1461814692647883_4355354669969808036_n_a96aba37.jpg", alt: "UOIA students playing football together", label: "Team spirit" },
    { src: "/manus-storage/740343477_1461815379314481_5096174174334504212_n_9a838419.jpg", alt: "UOIA student community activity", label: "Campus life" },
    { src: "/manus-storage/WhatsAppImage2026-07-16at4.59.47PM_aa048ef9.jpeg", alt: "UOIA students and educators enjoying campus life", label: "Community energy" },
  ],
};

type VisualHighlightProps = {
  platform: "Instagram" | "TikTok";
  profileUrl: string;
  profileHandle: string;
};

function VisualHighlights({ platform, profileUrl, profileHandle }: VisualHighlightProps) {
  const highlights = platform === "Instagram" ? SOCIAL_VISUAL_HIGHLIGHTS.instagram : SOCIAL_VISUAL_HIGHLIGHTS.tiktok;
  const PlatformIcon = platform === "Instagram" ? Instagram : Music2;
  const accent = platform === "Instagram" ? "from-fuchsia-600 via-pink-600 to-orange-500" : "from-cyan-400 via-slate-100 to-pink-500";
  const badgeText = platform === "Instagram" ? "Instagram highlights" : "TikTok highlights";
  const viewMoreLabel = `View more on ${platform}`;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2" aria-label={`${platform} visual highlights`}>
        {highlights.map((highlight, index) => (
          <a key={highlight.src} href={profileUrl} target="_blank" rel="noopener noreferrer" className="group relative aspect-[4/5] overflow-hidden rounded-xl bg-slate-900 shadow-sm transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-lg hover:shadow-black/30 focus:outline-none focus:ring-2 focus:ring-white motion-reduce:transform-none motion-reduce:transition-none" aria-label={`${highlight.label} — view ${platform} profile`}>
            <img src={highlight.src} alt={highlight.alt} className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.08] motion-reduce:transform-none motion-reduce:transition-none" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-white/10 opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 motion-reduce:transition-none" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/45 to-transparent px-2 pb-2 pt-8"><p className="translate-y-1 text-[10px] font-bold leading-tight text-white transition-transform duration-300 ease-out group-hover:translate-y-0 motion-reduce:transform-none motion-reduce:transition-none">{highlight.label}</p></div>
            <div className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 motion-reduce:transition-none"><span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/60 bg-slate-950/75 text-white shadow-lg backdrop-blur-sm"><ExternalLink className="h-4 w-4" /></span></div>
          </a>
        ))}
      </div>
      <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4 text-center transition-colors duration-300 hover:border-white/25 motion-reduce:transition-none">
        <div className="flex items-center justify-center gap-2 text-sm font-black text-white"><PlatformIcon className={platform === "Instagram" ? "h-4 w-4 text-fuchsia-400" : "h-4 w-4 text-cyan-300"} /> {badgeText}</div>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-400">A selection of authentic UOIA campus moments. Visit the official profile for the complete, current feed.</p>
        <a href={profileUrl} target="_blank" rel="noopener noreferrer" className={`mt-3 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r ${accent} px-4 py-2.5 text-xs font-black text-white shadow-lg transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.02] hover:shadow-xl active:scale-[0.97] focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-slate-900 motion-reduce:transform-none motion-reduce:transition-none`}><PlatformIcon className="h-4 w-4" /> {viewMoreLabel} <ExternalLink className="h-3.5 w-3.5" /></a>
        <p className="mt-2 text-[10px] font-semibold text-slate-500">{profileHandle}</p>
      </div>
    </div>
  );
}

const PLATFORMS = [
  {
    name: "YouTube",
    handle: "@universalonemerida",
    url: SOCIAL_LINKS.youtube,
    icon: Youtube,
    color: "bg-red-600",
    hoverColor: "hover:bg-red-700",
    textColor: "text-red-500",
    borderColor: "border-red-500/30",
    bgLight: "bg-red-500/10",
    description: "Watch our full documentary series, student showcases, campus tours, and program highlights spanning 10+ years.",
    cta: "Watch on YouTube",
    followers: "Subscribe for weekly content",
  },
  {
    name: "Instagram",
    handle: "@uone.international.academy",
    url: SOCIAL_LINKS.instagram,
    icon: Instagram,
    color: "bg-gradient-to-br from-purple-600 via-pink-600 to-orange-500",
    hoverColor: "hover:opacity-90",
    textColor: "text-pink-500",
    borderColor: "border-pink-500/30",
    bgLight: "bg-pink-500/10",
    description: "Daily inspiration from our campuses worldwide — student art, STEAM projects, athletic training, and cultural celebrations.",
    cta: "Follow on Instagram",
    followers: "Daily campus life & student stories",
  },
  {
    name: "Facebook",
    handle: "Universal One Academy",
    url: SOCIAL_LINKS.facebook,
    icon: Facebook,
    color: "bg-blue-600",
    hoverColor: "hover:bg-blue-700",
    textColor: "text-blue-500",
    borderColor: "border-blue-500/30",
    bgLight: "bg-blue-500/10",
    description: "Connect with our parent community, get program updates, event announcements, and see the latest news from all our global campuses.",
    cta: "Follow on Facebook",
    followers: "Community updates & events",
  },
  {
    name: "TikTok",
    handle: "@universaloneacademy",
    url: SOCIAL_LINKS.tiktok,
    icon: Music2,
    color: "bg-slate-900 border border-white/20",
    hoverColor: "hover:bg-slate-800",
    textColor: "text-cyan-400",
    borderColor: "border-cyan-400/30",
    bgLight: "bg-cyan-400/10",
    description: "Short-form highlights of student life, athletic moments, language learning, and the vibrant energy of our global academy community.",
    cta: "Follow on TikTok",
    followers: "Short-form student highlights",
  },
];

const TIMELINE = [
  { year: "2014", title: "Founded in Mérida, Mexico", desc: "Universal One International Academy opens its doors with a vision for Solarpunk education." },
  { year: "2016", title: "First International Students", desc: "Students from 15 countries join, establishing our multilingual, multicultural identity." },
  { year: "2018", title: "STEAM Curriculum Launch", desc: "Full Science, Technology, Engineering, Arts & Mathematics integration across all programs." },
  { year: "2020", title: "Global Athletics Program", desc: "International athletic gap year program launches with residency partnerships in Dallas and Denver, USA." },
  { year: "2022", title: "50+ Countries Milestone", desc: "Our community now spans over 50 countries across 6 continents." },
  { year: "2024", title: "10 Year Anniversary", desc: "Celebrating a decade of empowering Knowledge Seekers worldwide with $150K+ in scholarships awarded." },
];

export default function MediaHub() {
  const [activeTab, setActiveTab] = useState<"videos" | "social" | "timeline">("videos");

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <NavBar />

      {/* Hero */}
      <section className="relative pt-24 lg:pt-32 pb-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-teal-900/30 via-slate-950 to-purple-900/20" />
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 bg-teal-500/10 border border-teal-500/30 rounded-full px-5 py-2 mb-6">
              <Camera className="w-4 h-4 text-teal-400" />
              <span className="text-teal-300 text-sm font-semibold tracking-wide">10 YEARS OF MEMORIES</span>
            </div>
            <h1 className="text-5xl lg:text-7xl font-black mb-6 leading-tight">
              Our{" "}
              <span className="bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                Story
              </span>{" "}
              in Motion
            </h1>
            <p className="text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed">
              A decade of STEAM education, global athletics, multilingual learning, and Solarpunk innovation — captured across thousands of photos and videos from our campuses worldwide.
            </p>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-14"
          >
            {STATS.map((stat) => (
              <div
                key={stat.label}
                className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3 mx-auto`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <div className="text-3xl font-black text-white">{stat.value}</div>
                <div className="text-slate-400 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Tab Navigation */}
      <div className="sticky top-16 lg:top-20 z-40 bg-slate-950/95 backdrop-blur border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 py-3">
            {[
              { id: "videos", label: "YouTube Videos", icon: Youtube },
              { id: "social", label: "Social Feeds", icon: Share2 },
              { id: "timeline", label: "10-Year Journey", icon: Award },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === tab.id
                    ? "bg-teal-500 text-white shadow-lg shadow-teal-500/25"
                    : "text-slate-400 hover:text-white hover:bg-white/10"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">

        {/* YouTube Videos Tab */}
        {activeTab === "videos" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-3xl font-black text-white">YouTube Channel</h2>
                <p className="text-slate-400 mt-1">Watch our full library of campus life, programs, and student achievements</p>
              </div>
              <a
                href={SOCIAL_LINKS.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-xl font-semibold transition-all"
              >
                <Youtube className="w-5 h-5" />
                Visit Channel
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            {/* YouTube Channel Embed */}
            <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden mb-10">
              <div className="p-6 border-b border-white/10 flex items-center gap-3">
                <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center">
                  <Youtube className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="font-bold text-white">@universalonemerida</div>
                  <div className="text-slate-400 text-sm">Universal One International Academy</div>
                </div>
              </div>
              {/* Embedded YouTube Channel Search */}
              <div className="aspect-video w-full">
                <iframe
                  src={`https://www.youtube.com/embed/Hm0nylW5JR8?rel=0&modestbranding=1&autoplay=0`}
                  title="Universal One Academy YouTube Channel"
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>

            {/* Featured Video Cards */}
            <h3 className="text-2xl font-bold text-white mb-6">Featured Playlists & Videos</h3>
            <div className="grid md:grid-cols-3 gap-6 mb-10">
              {[
                { title: "STEAM Education in Action", desc: "Week 3 at Universal One — hands-on STEAM projects and student highlights", videoId: "Hm0nylW5JR8", url: "https://www.youtube.com/watch?v=Hm0nylW5JR8" },
                { title: "UOIA Student Shorts #1", desc: "A quick look at life at Universal One International Academy — students in action!", videoId: "J-OJKkjQLsk", url: "https://www.youtube.com/shorts/J-OJKkjQLsk" },
                { title: "UOIA Student Shorts #2", desc: "More moments from our Global Citizens — STEAM, sports, and community at UOIA", videoId: "tHz2b2gUvhA", url: "https://www.youtube.com/shorts/tHz2b2gUvhA" },
              ].map((playlist) => (
                <a
                  key={playlist.title}
                  href={playlist.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-red-500/40 hover:bg-white/10 transition-all"
                >
                  <div className="relative aspect-video bg-slate-800 overflow-hidden">
                    <img
                      src={`https://img.youtube.com/vi/${playlist.videoId}/hqdefault.jpg`}
                      alt={playlist.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center shadow-xl">
                        <Play className="w-7 h-7 text-white ml-1" />
                      </div>
                    </div>
                  </div>
                  <div className="p-4">
                    <h4 className="font-bold text-white group-hover:text-red-400 transition-colors">{playlist.title}</h4>
                    <p className="text-slate-400 text-sm mt-1">{playlist.desc}</p>
                  </div>
                </a>
              ))}
            </div>

            {/* CTA */}
            <div className="bg-gradient-to-r from-red-900/30 to-slate-900/50 border border-red-500/20 rounded-3xl p-8 text-center">
              <Youtube className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-2xl font-black text-white mb-2">10+ Years of Video Content</h3>
              <p className="text-slate-300 mb-6 max-w-xl mx-auto">
                Our YouTube channel is a living archive of a decade of student achievements, campus life, and global adventures. Subscribe to never miss a moment.
              </p>
              <a
                href={SOCIAL_LINKS.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-red-600/25"
              >
                <Youtube className="w-5 h-5" />
                Subscribe to Our Channel
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </motion.div>
        )}

        {/* Social Feeds Tab */}
        {activeTab === "social" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <div className="mb-10">
              <h2 className="text-3xl font-black text-white">Social Media Feeds</h2>
              <p className="text-slate-400 mt-1">Follow us across all platforms for daily updates from our global campuses</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {PLATFORMS.map((platform) => (
                <motion.div
                  key={platform.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`bg-white/5 border ${platform.borderColor} rounded-3xl overflow-hidden hover:bg-white/8 transition-all group`}
                >
                  {/* Platform Header */}
                  <div className={`p-5 border-b ${platform.borderColor} flex items-center justify-between`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-11 h-11 ${platform.color} rounded-xl flex items-center justify-center shadow-lg`}>
                        <platform.icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="font-bold text-white">{platform.name}</div>
                        <div className={`text-sm ${platform.textColor}`}>{platform.handle}</div>
                      </div>
                    </div>
                    <a
                      href={platform.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex items-center gap-1.5 ${platform.bgLight} ${platform.textColor} border ${platform.borderColor} px-4 py-2 rounded-xl text-sm font-semibold hover:opacity-80 transition-all`}
                    >
                      {platform.cta}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  {/* Platform Description */}
                  <div className="p-5 border-b border-white/5">
                    <p className="text-slate-300 text-sm leading-relaxed">{platform.description}</p>
                    <div className={`inline-flex items-center gap-1.5 mt-3 text-xs ${platform.textColor} ${platform.bgLight} px-3 py-1.5 rounded-full`}>
                      <Heart className="w-3 h-3" />
                      {platform.followers}
                    </div>
                  </div>

                  {/* Embed Area */}
                  <div className="p-5">
                    {platform.name === "Facebook" && (
                      <div className="rounded-2xl overflow-hidden bg-white">
                        <iframe
                          src="https://www.facebook.com/plugins/page.php?href=https%3A%2F%2Fwww.facebook.com%2Funiversaloneacademy&tabs=timeline&width=500&height=400&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=true"
                          width="100%"
                          height="400"
                          style={{ border: "none", overflow: "hidden" }}
                          scrolling="no"
                          frameBorder="0"
                          allowFullScreen
                          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                          title="Universal One Academy Facebook Page"
                        />
                      </div>
                    )}

                    {platform.name === "Instagram" && (
                      <VisualHighlights platform="Instagram" profileUrl={SOCIAL_LINKS.instagram} profileHandle="@uone.international.academy" />
                    )}

                    {platform.name === "TikTok" && (
                      <VisualHighlights platform="TikTok" profileUrl={SOCIAL_LINKS.tiktok} profileHandle="@universaloneacademy" />
                    )}

                    {platform.name === "YouTube" && (
                      <div className="aspect-video rounded-2xl overflow-hidden">
                        <iframe
                          src={`https://www.youtube.com/embed/Hm0nylW5JR8?rel=0&modestbranding=1`}
                          title="Universal One Academy YouTube"
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* All Platforms CTA */}
            <div className="mt-12 bg-gradient-to-r from-teal-900/30 via-slate-900/50 to-purple-900/30 border border-white/10 rounded-3xl p-8 text-center">
              <h3 className="text-2xl font-black text-white mb-3">Follow Our Journey Everywhere</h3>
              <p className="text-slate-300 mb-8 max-w-2xl mx-auto">
                Join thousands of families, students, and educators following Universal One International Academy across all platforms. Our community spans 50+ countries and 10+ years of shared memories.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                {PLATFORMS.map((p) => (
                  <a
                    key={p.name}
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center gap-2 ${p.bgLight} border ${p.borderColor} ${p.textColor} px-5 py-2.5 rounded-xl font-semibold text-sm hover:opacity-80 transition-all`}
                  >
                    <p.icon className="w-4 h-4" />
                    {p.name}
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* 10-Year Timeline Tab */}
        {activeTab === "timeline" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <div className="mb-10">
              <h2 className="text-3xl font-black text-white">10 Years of Universal One</h2>
              <p className="text-slate-400 mt-1">From a single campus in Mérida to a global network of Knowledge Seekers</p>
            </div>

            {/* Timeline */}
            <div className="relative">
              {/* Vertical line */}
              <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-teal-500 via-purple-500 to-orange-500 hidden md:block" />

              <div className="space-y-8">
                {TIMELINE.map((item, idx) => (
                  <motion.div
                    key={item.year}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: idx * 0.1 }}
                    className="flex gap-6 items-start"
                  >
                    {/* Year bubble */}
                    <div className="hidden md:flex flex-col items-center flex-shrink-0">
                      <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-2xl flex items-center justify-center font-black text-white text-sm shadow-lg shadow-teal-500/25 z-10">
                        {item.year}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/8 hover:border-teal-500/30 transition-all">
                      <div className="md:hidden text-teal-400 font-black text-sm mb-2">{item.year}</div>
                      <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                      <p className="text-slate-400 leading-relaxed">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Legacy CTA */}
            <div className="mt-16 bg-gradient-to-br from-teal-900/40 to-emerald-900/20 border border-teal-500/20 rounded-3xl p-10 text-center">
              <div className="text-6xl mb-4">🌱</div>
              <h3 className="text-3xl font-black text-white mb-4">Be Part of the Next Chapter</h3>
              <p className="text-slate-300 text-lg mb-8 max-w-2xl mx-auto">
                Ten years of building Knowledge Seekers. The next decade starts with your child. Join our global community of learners, athletes, and innovators.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a
                  href="/apply"
                  className="inline-flex items-center justify-center gap-2 bg-teal-500 hover:bg-teal-600 text-white px-8 py-3.5 rounded-xl font-bold transition-all shadow-lg shadow-teal-500/25"
                >
                  Apply for Admission
                  <ExternalLink className="w-4 h-4" />
                </a>
                <a
                  href={SOCIAL_LINKS.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-8 py-3.5 rounded-xl font-bold transition-all"
                >
                  <Youtube className="w-5 h-5 text-red-400" />
                  Watch Our Story
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </div>
      <Footer />
    </div>
  );
}
