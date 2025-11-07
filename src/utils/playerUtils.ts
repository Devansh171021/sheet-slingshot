// Utility functions for player management

export const roleOrder = ["wicketkeeper", "batsman", "allrounder", "bowler"];

// Normalize role to standard format for sorting
export const normalizeRole = (role?: string): string => {
  if (!role) return "";
  const r = role.toString().toLowerCase().trim();
  
  // Handle various role formats
  if (r.includes("wicket") || r.includes("wk") || r === "w") return "wicketkeeper";
  if (r.includes("bat") || r === "b") return "batsman";
  if (r.includes("all") || r.includes("round") || r === "ar") return "allrounder";
  if (r.includes("bowl") || r === "bw") return "bowler";
  
  return r;
};

// Convert common share/preview links to direct image/raw URLs
export const normalizeImageUrl = (url?: string) => {
  if (!url) return "";
  const u = url.trim();

  try {
    // Google Drive file preview: /file/d/FILE_ID/view
    let m = u.match(/\/d\/([a-zA-Z0-9_-]+)(?:\/|$)/);
    if (m && m[1]) return `https://drive.google.com/uc?export=view&id=${m[1]}`;

    // Google Drive sharing links with view?usp=sharing
    m = u.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (m && m[1] && u.includes("drive.google.com")) {
      return `https://drive.google.com/uc?export=view&id=${m[1]}`;
    }

    // Google Drive alternative: open?id=FILE_ID or ?id=FILE_ID
    m = u.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (m && m[1]) return `https://drive.google.com/uc?export=view&id=${m[1]}`;

    // Dropbox share links: ?dl=0 or ?dl=1 => raw
    if (u.includes("dropbox.com")) {
      return u.replace("?dl=0", "?raw=1").replace("?dl=1", "?raw=1");
    }

    // Google Photos: remove size parameter and use direct link
    if (u.includes("googleusercontent.com") || u.includes("ggpht.com")) {
      return u.split("=")[0] + "=s800"; // Set consistent size
    }

    // Return as-is if already a direct image URL
    return u;
  } catch (err) {
    return url;
  }
};

// Build image candidates - REMOTE URLS ONLY (no local files)
export const buildImageCandidates = (playerName: string, rawUrl?: string): string[] => {
  const candidates: string[] = [];
  
  // Only use remote URLs from the sheet
  if (rawUrl && rawUrl.trim()) {
    const u = rawUrl.trim();
    try {
      const direct = normalizeImageUrl(u);
      if (direct) candidates.push(direct);

      // If it's a Google Drive URL, also try the thumbnail endpoint
      let m = u.match(/\/d\/([a-zA-Z0-9_-]+)(?:\/|$)/) || u.match(/[?&]id=([a-zA-Z0-9_-]+)/);
      if (m && m[1]) {
        const id = m[1];
        candidates.push(`https://drive.google.com/thumbnail?id=${id}&sz=w1000`);
      }

      // Try Google Drive direct download/view links
      if (u.includes("drive.google.com")) {
        m = u.match(/\/d\/([a-zA-Z0-9_-]+)/);
        if (m && m[1]) {
          candidates.push(`https://drive.google.com/uc?export=view&id=${m[1]}`);
        }
      }

      // Try proxy via images.weserv.nl (helps with CORS/referrer issues)
      try {
        const parsed = new URL(u);
        const noProtocol = `${parsed.host}${parsed.pathname}${parsed.search}`;
        candidates.push(`https://images.weserv.nl/?url=${encodeURIComponent(noProtocol)}&w=800&h=1066&fit=cover`);
      } catch {}
    } catch {
      // Ignore errors in remote URL processing
    }
  }

  return candidates;
};


