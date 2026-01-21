import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getApplicationById } from "../../api/applications.api";
import type { Application } from "../../types/application";
import Loader from "../../components/common/Loader";
import ReactPlayer from "react-player";

export default function DemoVideo() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [playerError, setPlayerError] = useState(false);

  useEffect(() => {
    const fetchApp = async () => {
      if (!id) return;
      try {
        const data = await getApplicationById(id);
        setApplication(data);
          } catch {
            // Error handling is done via component state
          } finally {
        setLoading(false);
      }
    };
    fetchApp();
  }, [id]);

  if (loading) return <Loader />;

  if (!application?.demo_video_url) {
    return (
      <div style={{ maxWidth: "1200px", margin: "0 auto", width: "100%" }}>
        <div style={{
          backgroundColor: "white",
          borderRadius: "8px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          border: "1px solid #e5e7eb",
          padding: "3rem",
          textAlign: "center"
        }}>
          <h2 style={{ 
            margin: "0 0 1rem 0",
            fontSize: "1.5rem",
            fontWeight: "600",
            color: "#111827"
          }}>
            Demo Video Not Available
          </h2>
          <p style={{ 
            color: "#6b7280", 
            marginBottom: "2rem",
            fontSize: "0.9375rem"
          }}>
            No demo video is available for this application.
          </p>
          <button
            onClick={() => navigate(`/catalog/${id}`)}
            style={{
              padding: "0.75rem 1.5rem",
              backgroundColor: "#3b82f6",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "500",
              fontSize: "0.9375rem",
              transition: "all 0.15s"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#2563eb";
              e.currentTarget.style.boxShadow = "0 4px 6px rgba(0,0,0,0.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#3b82f6";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            ← Back to Details
          </button>
        </div>
      </div>
    );
  }


  return (
    <div style={{ 
      maxWidth: "1400px", 
      margin: "0 auto", 
      width: "100%",
      padding: "1.5rem",
      boxSizing: "border-box"
    }}>
      {/* Back Button */}
      <button
        onClick={() => navigate(`/catalog/${id}`)}
        style={{
          marginBottom: "2rem",
          padding: "0.625rem 1.25rem",
          backgroundColor: "#ffffff",
          color: "#374151",
          border: "1px solid #d1d5db",
          borderRadius: "8px",
          cursor: "pointer",
          fontWeight: "500",
          fontSize: "0.875rem",
          transition: "all 0.15s",
          display: "inline-flex",
          alignItems: "center",
          gap: "0.5rem"
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = "#f9fafb";
          e.currentTarget.style.borderColor = "#9ca3af";
          e.currentTarget.style.boxShadow = "0 2px 4px rgba(0,0,0,0.05)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = "#ffffff";
          e.currentTarget.style.borderColor = "#d1d5db";
          e.currentTarget.style.boxShadow = "none";
        }}
      >
        ← Back to Details
      </button>
      
      {/* Header Section */}
      <div style={{
        marginBottom: "2rem",
        paddingBottom: "1rem",
        borderBottom: "2px solid #e5e7eb"
      }}>
        <h1 style={{
          margin: 0,
          fontSize: "clamp(1.5rem, 4vw, 2rem)",
          fontWeight: "700",
          color: "#111827",
          marginBottom: "0.5rem",
          lineHeight: "1.2"
        }}>
          Demo Video: {application.name}
        </h1>
        <p style={{
          margin: 0,
          color: "#6b7280",
          fontSize: "0.9375rem"
        }}>
          Watch the demonstration video for this application
        </p>
      </div>
      
      {/* Video Container */}
      <div style={{
        backgroundColor: "white",
        padding: "1.5rem",
        borderRadius: "12px",
        boxShadow: "0 4px 6px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.08)",
        border: "1px solid #e5e7eb",
        position: "relative"
      }}>
        {!playerError ? (
          /* Try iframe for Google Drive videos */
          application.demo_video_url.includes("drive.google.com") ? (
            (() => {
              // Extract Google Drive file ID from various URL formats
              let fileId = null;

              // Try different Google Drive URL patterns
              const patterns = [
                /\/d\/([a-zA-Z0-9_-]+)/,  // /d/FILE_ID/
                /id=([a-zA-Z0-9_-]+)/,    // ?id=FILE_ID or &id=FILE_ID
                /\/file\/d\/([a-zA-Z0-9_-]+)/, // /file/d/FILE_ID/
              ];

              for (const pattern of patterns) {
                const match = application.demo_video_url.match(pattern);
                if (match && match[1]) {
                  fileId = match[1];
                  break;
                }
              }

              if (!fileId) {
                // If we can't extract file ID, fall back to error state
                setPlayerError(true);
                return null;
              }

              return (
                <div style={{
                  position: "relative",
                  width: "100%",
                  paddingBottom: "56.25%", // 16:9 aspect ratio
                  height: 0,
                  overflow: "hidden",
                  borderRadius: "8px",
                  backgroundColor: "#000000",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
                }}>
                  <iframe
                    src={`https://drive.google.com/file/d/${fileId}/preview`}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: "100%",
                      border: "none",
                      borderRadius: "8px"
                    }}
                    allow="autoplay; encrypted-media"
                    allowFullScreen
                    onError={() => {
                      setPlayerError(true);
                    }}
                  />
                </div>
              );
            })()
          ) : application.demo_video_url.includes("youtube.com") || application.demo_video_url.includes("youtu.be") ? (
            /* Try iframe for YouTube videos */
            (() => {
              // Convert YouTube URLs to embed format
              let embedUrl = application.demo_video_url;

              // Handle youtu.be short URLs
              if (application.demo_video_url.includes("youtu.be")) {
                const videoId = application.demo_video_url.match(/youtu\.be\/([a-zA-Z0-9_-]+)/)?.[1];
                if (videoId) {
                  embedUrl = `https://www.youtube.com/embed/${videoId}`;
                }
              }
              // Handle youtube.com URLs
              else if (application.demo_video_url.includes("youtube.com")) {
                const videoId = application.demo_video_url.match(/[?&]v=([a-zA-Z0-9_-]+)/)?.[1];
                if (videoId) {
                  embedUrl = `https://www.youtube.com/embed/${videoId}`;
                }
              }

              return (
                <div style={{
                  position: "relative",
                  width: "100%",
                  paddingBottom: "56.25%", // 16:9 aspect ratio
                  height: 0,
                  overflow: "hidden",
                  borderRadius: "8px",
                  backgroundColor: "#000000",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
                }}>
                  <iframe
                    src={`${embedUrl}?rel=0&modestbranding=1`}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: "100%",
                      border: "none",
                      borderRadius: "8px"
                    }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    onError={() => {
                      setPlayerError(true);
                    }}
                  />
                </div>
              );
            })()
          ) : (
            /* Try React Player for other URLs */
            <div style={{
              position: "relative",
              width: "100%",
              paddingBottom: "56.25%", // 16:9 aspect ratio
              height: 0,
              overflow: "hidden",
              borderRadius: "8px",
              backgroundColor: "#000000",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
            }}>
              <ReactPlayer
                {...({
                  url: application.demo_video_url,
                  width: "100%",
                  height: "100%",
                  controls: true,
                  playing: false,
                  style: {
                    position: "absolute",
                    top: 0,
                    left: 0
                  },
                  onError: () => {
                    setPlayerError(true);
                  }
                } as React.ComponentProps<typeof ReactPlayer>)}
              />
            </div>
          )
        ) : (
          /* Fallback: Button to Open in Google Drive */
          <div style={{ textAlign: "center" }}>
            {/* Video Player Placeholder */}
            <div style={{
              width: "100%",
              maxWidth: "600px",
              margin: "0 auto 2rem",
              paddingBottom: "56.25%",
              position: "relative",
              backgroundColor: "#1f2937",
              borderRadius: "12px",
              boxShadow: "0 8px 16px rgba(0,0,0,0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden"
            }}>
              <div style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                textAlign: "center"
              }}>
                <div style={{
                  width: "100px",
                  height: "100px",
                  margin: "0 auto 1.5rem",
                  backgroundColor: "rgba(59, 130, 246, 0.95)",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 8px 24px rgba(59, 130, 246, 0.4)"
                }}>
                  <svg 
                    width="40" 
                    height="40" 
                    viewBox="0 0 24 24" 
                    fill="white"
                    style={{ marginLeft: "4px" }}
                  >
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                </div>
              </div>
            </div>

            {/* Open in New Tab Button */}
            <a
              href={application.demo_video_url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.75rem",
                padding: "1.25rem 3rem",
                backgroundColor: "#3b82f6",
                color: "white",
                textDecoration: "none",
                borderRadius: "10px",
                fontWeight: "600",
                fontSize: "1.125rem",
                transition: "all 0.2s",
                boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
                cursor: "pointer"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#2563eb";
                e.currentTarget.style.boxShadow = "0 6px 16px rgba(59, 130, 246, 0.4)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#3b82f6";
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(59, 130, 246, 0.3)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <svg 
                width="24" 
                height="24" 
                viewBox="0 0 24 24" 
                fill="currentColor"
              >
                <path d="M8 5v14l11-7z"/>
              </svg>
              Watch Demo on Google Drive
            </a>
            
            <p style={{
              marginTop: "1.5rem",
              color: "#6b7280",
              fontSize: "0.875rem",
              lineHeight: "1.5",
              textAlign: "center",
              maxWidth: "500px",
              marginLeft: "auto",
              marginRight: "auto"
            }}>
              Click the button above to open the video in Google Drive. The video will open in a new tab with full playback controls.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}