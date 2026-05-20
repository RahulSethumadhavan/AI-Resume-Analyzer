import React, { useState } from "react";
import "./index.css";

const ScoreRing = ({ score }) => {
  const circumference = 2 * Math.PI * 70;
  const offset = circumference - (score / 100) * circumference;
  
  const getScoreColor = () => {
    if (score >= 75) return "#10B981"; // emerald
    if (score >= 50) return "#F59E0B"; // amber
    return "#F43F5E"; // rose
  };

  return (
    <div className="score-ring">
      <svg viewBox="0 0 160 160">
        <circle
          cx="80"
          cy="80"
          r="70"
          fill="none"
          stroke="rgba(99, 102, 241, 0.1)"
          strokeWidth="8"
        />
        <circle
          cx="80"
          cy="80"
          r="70"
          fill="none"
          stroke={getScoreColor()}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{
            animation: `scoreRingFill 1.2s ease-out forwards`,
          }}
        />
      </svg>
      <div className="score-ring-text">
        <div className="score-ring-value">{score}%</div>
        <div className="score-ring-label">Match Score</div>
      </div>
    </div>
  );
};

const YourResumes = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
    setError("");
  };

  const handleUploadAndAnalyze = async () => {
    if (!selectedFile) {
      setError("Please select a resume to upload.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setError("You must be logged in.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", selectedFile);

    try {
      setLoading(true);
      setError("");

      // STEP 1: Upload Resume
      const uploadResponse = await fetch(
        "http://localhost:5000/resume/upload",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (!uploadResponse.ok) {
        const errorText = await uploadResponse.text();
        throw new Error(errorText || "Resume upload failed.");
      }

      const data = await uploadResponse.json();

      // STEP 2: Analyze Resume
      const rawData = {
        resumeText: data.text,
        jobDescription:
          "Junior Full Stack Developer. We are looking for a motivated entry-level Full Stack Developer to join our engineering team. You will work on building and maintaining web applications using modern technologies. Requirements: Bachelor's degree in Computer Science or related field. Proficiency in HTML, CSS, JavaScript, and React. Experience with Node.js, Express, and REST APIs. Familiarity with MongoDB or any NoSQL database. Understanding of Git and version control. Strong problem-solving skills and attention to detail. Good communication and teamwork abilities. Nice to Have: Experience with TypeScript, Redux, or Next.js. Exposure to cloud platforms like AWS or Azure. Knowledge of CI/CD pipelines and Docker. Responsibilities: Develop and maintain responsive web applications. Build RESTful APIs and integrate with frontend components. Write clean, maintainable, and well-documented code. Collaborate with designers, product managers, and senior developers. Participate in code reviews and contribute to team best practices. Debug and resolve technical issues across the full stack.",
      };

      const analyzeResponse = await fetch(
        "http://localhost:5000/resume/analyze",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(rawData),
        }
      );

      if (!analyzeResponse.ok) {
        const errorText = await analyzeResponse.text();
        throw new Error(errorText || "Resume analysis failed.");
      }
      const analyzeData = await analyzeResponse.json();
      setAnalysisResult(analyzeData);
      setShowModal(true);

    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="resume-container">
      {/* Upload Section */}
      <div className="upload-section">
        <h2>Upload Your Resume</h2>
        
        <label className="upload-zone">
          <span className="upload-zone-icon">📄</span>
          <div className="upload-zone-text">Click or drag to upload</div>
          <div className="upload-zone-hint">.pdf files only</div>
          <input
            type="file"
            accept=".pdf"
            onChange={handleFileChange}
          />
        </label>

        {selectedFile && (
          <div style={{ 
            fontSize: "14px", 
            color: "#06B6D4", 
            padding: "8px 16px",
            background: "rgba(6, 182, 212, 0.1)",
            borderRadius: "6px"
          }}>
            ✓ {selectedFile.name}
          </div>
        )}

        <button 
          className="btn-upload" 
          onClick={handleUploadAndAnalyze} 
          disabled={loading}
        >
          {loading ? "Processing..." : "Upload & Analyze"}
        </button>

        {error && <p className="error">{error}</p>}
      </div>

      {/* Analysis Dashboard */}
      {analysisResult && (
        <div className="analysis-section">
          <div className="score-ring-container">
            <ScoreRing score={analysisResult.score || 0} />
          </div>

          <div className="keyword-section">
            <h3>🎯 Matched Keywords</h3>
            <div className="keyword-pills">
              {analysisResult.suggestions?.analysis?.resume_skills?.slice(0, 8).map((skill, idx) => (
                <span key={idx} className="keyword-pill matched">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="keyword-section" style={{ borderLeftColor: "#F43F5E" }}>
            <h3>⚠️ Missing Keywords</h3>
            <div className="keyword-pills">
              {analysisResult.suggestions?.analysis?.missing_skills?.from_resume_for_job_description?.slice(0, 8).map((skill, idx) => (
                <span key={idx} className="keyword-pill missing">
                  {skill}
                </span>
              )) || <span style={{ color: "#94A3B8" }}>No missing keywords detected</span>}
            </div>
          </div>

          <button 
            style={{
              background: "#6366F1",
              color: "#F8FAFC",
              border: "none",
              padding: "12px 24px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600",
              width: "100%"
            }}
            onClick={() => setShowModal(true)}
          >
            View Full Report ✨
          </button>
        </div>
      )}

      {/* Modal Report */}
      {showModal && analysisResult?.success && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>🚀 ATS Resume Analysis Report</h2>

            {(() => {
              const report =
                analysisResult.suggestions?.analysis ??
                analysisResult.suggestions ??
                analysisResult;

              return (
                <>
                  <p>
                    <strong>Compatibility Score:</strong>{" "}
                    {report?.compatibility_score ?? analysisResult.score ?? "N/A"}%
                  </p>

                  <h3>Resume Skills</h3>
                  <ul>
                    {report?.resume_skills?.map((skill, index) => (
                      <li key={index}>{skill}</li>
                    ))}
                  </ul>

                  <h3>Job Description Skills</h3>
                  <ul>
                    {report?.job_description_skills?.map((skill, index) => (
                      <li key={index}>{skill}</li>
                    ))}
                  </ul>

                  <h3>Missing Skills (Add to Resume)</h3>
                  <ul>
                    {report?.missing_skills?.from_resume_for_job_description?.map(
                      (skill, index) => (
                        <li key={index}>{skill}</li>
                      )
                    )}
                  </ul>

                  <h3>Extra Skills (Not Required by Job)</h3>
                  <ul>
                    {report?.missing_skills?.from_job_description_for_resume?.map(
                      (skill, index) => (
                        <li key={index}>{skill}</li>
                      )
                    )}
                  </ul>

                  <h3>ATS Optimization Tips</h3>
                  <ul>
                    {report?.ats_optimization_tips?.map((tip, index) => (
                      <li key={index}>{tip.replace(/\*\*/g, "")}</li>
                    ))}
                  </ul>

                  <h3>Bullet Point Improvements</h3>
                  {report?.ats_optimized_bullet_point_improvements?.map(
                    (item, index) => (
                      <div key={index} style={{ marginBottom: "15px" }}>
                        <p>
                          <strong>Original:</strong> {item.original_summary}
                        </p>
                        <p>
                          <strong>Reasoning:</strong> {item.reasoning}
                        </p>
                        <strong>Suggested Bullets:</strong>
                        <ul>
                          {item.suggested_bullets?.map((bullet, i) => (
                            <li key={i}>{bullet}</li>
                          ))}
                        </ul>
                      </div>
                    )
                  )}

                  <h3>Overall Assessment</h3>
                  <p>{report?.overall_assessment}</p>

                  <button onClick={() => setShowModal(false)}>Close</button>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

export default YourResumes;