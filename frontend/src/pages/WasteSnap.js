import React, { useState } from 'react';
import axios from 'axios';

function WasteSnap({ userId }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('image', selectedFile);
    formData.append('userId', userId);

    try {
      const response = await axios.post('/api/wastesnap/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(response.data);
    } catch (error) {
      alert('Error analyzing image: ' + error.message);
    }
    setLoading(false);
  };

  return (
    <div className="page-container">
      <h2>📸 WasteSnap</h2>
      <p>Upload a photo of waste to identify and get disposal instructions</p>
      
      <input type="file" accept="image/*" capture="environment" onChange={handleFileChange} />
      <button onClick={handleAnalyze} disabled={!selectedFile || loading}>
        {loading ? 'Analyzing...' : 'Analyze Waste'}
      </button>

      {result && (
        <div className="result-card">
          <h3>Analysis Result</h3>
          <p><strong>Waste Type:</strong> {result.wasteType}</p>
          <p><strong>Recyclable:</strong> {result.recyclable ? 'Yes ♻️' : 'No'}</p>
          <p><strong>Disposal Instructions:</strong> {result.disposalInstructions}</p>
        </div>
      )}
    </div>
  );
}

export default WasteSnap;
