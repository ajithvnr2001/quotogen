import React, { useState, useRef, useEffect, useCallback } from 'react';
import ReactCrop, { Crop, PixelCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

// Types and Interfaces
interface Quote {
  id: string;
  text: string;
  category: string;
  language: string;
}

interface Category {
  name: string;
  emoji: string;
  color: string;
}

interface Language {
  name: string;
  flag: string;
}

interface SocialMediaSize {
  name: string;
  width: number;
  height: number;
  aspectRatio: number;
  description: string;
  icon: string;
}

const SOCIAL_MEDIA_SIZES: Record<string, SocialMediaSize> = {
  'instagram-post': { name: 'Instagram Post', width: 1080, height: 1080, aspectRatio: 1, description: 'Square post', icon: '📸' },
  'instagram-story': { name: 'Instagram Story', width: 1080, height: 1920, aspectRatio: 9/16, description: 'Vertical story', icon: '📱' },
  'facebook-post': { name: 'Facebook Post', width: 1200, height: 630, aspectRatio: 1200/630, description: 'Landscape post', icon: '👥' },
  'twitter-post': { name: 'X (Twitter) Post', width: 1200, height: 675, aspectRatio: 16/9, description: 'Twitter card', icon: '🐦' },
  'linkedin-post': { name: 'LinkedIn Post', width: 1200, height: 627, aspectRatio: 1200/627, description: 'Professional post', icon: '💼' },
  'youtube-thumbnail': { name: 'YouTube Thumbnail', width: 1280, height: 720, aspectRatio: 16/9, description: 'Video thumbnail', icon: '📺' },
  'custom': { name: 'Custom Size', width: 1080, height: 1080, aspectRatio: 1, description: 'User defined', icon: '🎨' },
};

// Constants
const API_BASE = 'https://api.quoteviral.online';

// Available Fonts
const AVAILABLE_FONTS = [
  { id: 'Inter', name: 'Inter', family: 'Inter' },
  { id: 'Arial', name: 'Arial', family: 'Arial' },
  { id: 'Helvetica', name: 'Helvetica', family: 'Helvetica' },
  { id: 'TimesNewRoman', name: 'Times New Roman', family: 'Times New Roman' },
  { id: 'Georgia', name: 'Georgia', family: 'Georgia' },
  { id: 'Poppins', name: 'Poppins', family: 'Poppins' },
  { id: 'Roboto', name: 'Roboto', family: 'Roboto' },
];

// Custom Hooks
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Utility Functions
const fetchResource = async (endpoint: string): Promise<any> => {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`);
    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Failed to fetch ${endpoint}:`, error);
    return null;
  }
};

// Main App Component
function App() {
  // State Management
  const [image, setImage] = useState<string | null>(null);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [categories, setCategories] = useState<Record<string, Category>>({});
  const [languages, setLanguages] = useState<Record<string, Language>>({});

  // Selection States
  const [selectedCategory, setSelectedCategory] = useState('motivational');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [selectedQuote, setSelectedQuote] = useState('');
  const [selectedFont, setSelectedFont] = useState('Inter');
  const [fontSize, setFontSize] = useState(48);
  const [fontColor, setFontColor] = useState('#000000');
  const [fontWeight, setFontWeight] = useState(400);
  const [isItalic, setIsItalic] = useState(false);
  const [customQuote, setCustomQuote] = useState('');
  const [useCustomQuote, setUseCustomQuote] = useState(false);

  // react-image-crop states
  const [crop, setCrop] = useState<Crop>({
    unit: '%',
    width: 80,
    height: 60,
    x: 10,
    y: 20,
  });
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();

  // Social Media Size States
  const [selectedSocialSize, setSelectedSocialSize] = useState('instagram-post');
  const [customWidth, setCustomWidth] = useState(1080);
  const [customHeight, setCustomHeight] = useState(1080);

  // Text Manipulation States
  const [textPosition, setTextPosition] = useState({ x: 0, y: 0 });
  const [textRotation, setTextRotation] = useState(0);
  const [mirrorText, setMirrorText] = useState(false);

  // UI States
  const [activePanel, setActivePanel] = useState('text');
  const [isDragMode] = useState(false);

  // Performance Optimization
  const debouncedFontSize = useDebounce(fontSize, 50);
  const debouncedTextRotation = useDebounce(textRotation, 50);

  // Generation States
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [userId] = useState(() => 'user_' + Math.random().toString(36).substr(2, 9));

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  // Initialize Data
  useEffect(() => {
    const initializeData = async () => {
      const [categoriesData, languagesData] = await Promise.all([
        fetchResource('/api/categories'),
        fetchResource('/api/languages')
      ]);

      if (categoriesData) setCategories(categoriesData);
      if (languagesData) setLanguages(languagesData);
    };

    initializeData();
  }, []);

  // Fetch Quotes when Category or Language Changes
  useEffect(() => {
    const fetchQuotes = async () => {
      const quotesData = await fetchResource(`/api/quotes?category=${selectedCategory}&language=${selectedLanguage}`);
      if (quotesData) {
        setQuotes(quotesData);
        setSelectedQuote(quotesData[0]?.text || '');
      }
    };

    fetchQuotes();
  }, [selectedCategory, selectedLanguage]);

  // Update Preview when Dependencies Change
  useEffect(() => {
    updatePreview();
  }, [
    completedCrop, selectedQuote, customQuote, useCustomQuote, 
    debouncedFontSize, fontColor, selectedFont, fontWeight, isItalic,
    textPosition, debouncedTextRotation, mirrorText, selectedSocialSize,
    customWidth, customHeight
  ]);

  // Event Handlers
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageSrc = e.target?.result as string;
        setImage(imageSrc);
        
        setCrop({
          unit: '%',
          width: 80,
          height: 60,
          x: 10,
          y: 20,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // Get current output dimensions
  const getCurrentOutputSize = () => {
    if (selectedSocialSize === 'custom') {
      return { width: customWidth, height: customHeight };
    }
    return {
      width: SOCIAL_MEDIA_SIZES[selectedSocialSize].width,
      height: SOCIAL_MEDIA_SIZES[selectedSocialSize].height
    };
  };

  // Canvas Preview Update
  const updatePreview = useCallback(() => {
    if (!imgRef.current || !previewCanvasRef.current || !completedCrop) return;

    const canvas = previewCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = imgRef.current;
    const outputSize = getCurrentOutputSize();
    
    // Set canvas size based on selected social media format
    const maxPreviewSize = 500;
    const aspectRatio = outputSize.width / outputSize.height;
    
    let canvasWidth, canvasHeight;
    if (aspectRatio > 1) {
      canvasWidth = maxPreviewSize;
      canvasHeight = maxPreviewSize / aspectRatio;
    } else {
      canvasHeight = maxPreviewSize;
      canvasWidth = maxPreviewSize * aspectRatio;
    }

    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    // Clear and set background
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Calculate scale for cropping
    const scaleX = img.naturalWidth / img.width;
    const scaleY = img.naturalHeight / img.height;

    // Draw cropped image
    ctx.drawImage(
      img,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      canvasWidth,
      canvasHeight
    );

    // Enhanced Text Drawing
    const currentQuote = useCustomQuote ? customQuote : selectedQuote;
    if (currentQuote) {
      const scaledFontSize = (debouncedFontSize * canvasWidth) / 800;
      
      ctx.font = `${isItalic ? 'italic ' : ''}${fontWeight} ${scaledFontSize}px ${selectedFont}`;
      ctx.fillStyle = fontColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Apply text transformations
      ctx.save();
      ctx.translate(canvasWidth / 2 + (textPosition.x * canvasWidth / 800), canvasHeight / 2 + (textPosition.y * canvasHeight / 600));
      ctx.rotate((debouncedTextRotation * Math.PI) / 180);
      ctx.scale(mirrorText ? -1 : 1, 1);

      // Text wrapping
      const words = currentQuote.split(' ');
      const lines: string[] = [];
      let currentLine = '';
      const maxWidth = canvasWidth - 80;

      words.forEach(word => {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        if (ctx.measureText(testLine).width > maxWidth && currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = testLine;
        }
      });
      lines.push(currentLine);

      // Draw text lines
      const lineHeight = scaledFontSize * 1.2;
      const totalTextHeight = lines.length * lineHeight;
      const startY = -(totalTextHeight / 2) + (lineHeight / 2);

      lines.forEach((line, index) => {
        ctx.fillText(line, 0, startY + (index * lineHeight));
      });

      ctx.restore();
    }
  }, [
    completedCrop, selectedQuote, customQuote, useCustomQuote, 
    debouncedFontSize, fontColor, selectedFont, fontWeight, isItalic,
    textPosition, debouncedTextRotation, mirrorText, selectedSocialSize,
    customWidth, customHeight
  ]);

  // Generate Final Image
  const generateQuote = async () => {
    if (!image) {
      alert('Please upload an image first');
      return;
    }

    const finalQuote = useCustomQuote ? customQuote : selectedQuote;
    if (!finalQuote) {
      alert('Please select or enter a quote');
      return;
    }

    setLoading(true);
    setGeneratedImage(null);

    try {
      const outputSize = getCurrentOutputSize();
      
      const response = await fetch(`${API_BASE}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: image,
          quoteText: finalQuote,
          fontId: selectedFont,
          fontSize: fontSize,
          fontColor: fontColor,
          fontWeight: fontWeight,
          isItalic: isItalic,
          userId,
          imageManipulation: {
            rotation: 0,
            scale: 1,
            cropX: completedCrop?.x || 0,
            cropY: completedCrop?.y || 0,
            cropWidth: completedCrop?.width || 0,
            cropHeight: completedCrop?.height || 0
          },
          textManipulation: {
            position: textPosition,
            rotation: textRotation,
            mirror: mirrorText
          },
          outputSize: {
            width: outputSize.width,
            height: outputSize.height,
            format: selectedSocialSize
          }
        })
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        setGeneratedImage(url);
      } else {
        const errorText = await response.text();
        throw new Error(`Generation failed: ${errorText}`);
      }
    } catch (error) {
      console.error('Generation failed:', error);
      alert('Failed to generate image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = () => {
    if (generatedImage) {
      const outputSize = getCurrentOutputSize();
      const sizeInfo = SOCIAL_MEDIA_SIZES[selectedSocialSize];
      const a = document.createElement('a');
      a.href = generatedImage;
      a.download = `quoteviral-${sizeInfo.name.toLowerCase().replace(/\s+/g, '-')}-${outputSize.width}x${outputSize.height}-${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <div className="h-screen bg-white flex">
      {/* Custom CSS Styles */}
      <style dangerouslySetInnerHTML={{
        __html: `
          .slider::-webkit-slider-thumb {
            appearance: none;
            width: 20px;
            height: 20px;
            background: #3b82f6;
            border-radius: 50%;
            cursor: pointer;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }
          
          .slider::-moz-range-thumb {
            width: 20px;
            height: 20px;
            background: #3b82f6;
            border-radius: 50%;
            cursor: pointer;
            border: none;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }
          
          .slider {
            background: #dbeafe;
          }
        `
      }} />

      {/* Top Navigation Bar */}
      <div className="absolute top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 flex items-center px-6 z-50 shadow-sm">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-bold text-gray-900">QuoteViral</h1>
          <div className="text-sm text-gray-500">Create viral content instantly</div>
        </div>
        
        <div className="ml-auto flex items-center space-x-4">
          {/* Social Media Size Selector */}
          <select
            value={selectedSocialSize}
            onChange={(e) => setSelectedSocialSize(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            {Object.entries(SOCIAL_MEDIA_SIZES).map(([key, size]) => (
              <option key={key} value={key}>
                {size.icon} {size.name} ({size.width}×{size.height})
              </option>
            ))}
          </select>

          {/* Upload Image Button */}
          <input 
            ref={fileInputRef} 
            type="file" 
            accept="image/*" 
            onChange={handleImageUpload} 
            className="hidden" 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
          >
            📸 Upload Image
          </button>

          {/* Generate Button */}
          <button
            onClick={generateQuote}
            disabled={!image || loading || (!useCustomQuote && !selectedQuote) || (useCustomQuote && !customQuote)}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Generating...' : '🚀 Generate'}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 pt-16 bg-gray-50">
        {/* Canvas Area */}
        <div className="flex-1 flex items-center justify-center p-8">
          {!image ? (
            <div className="text-center">
              <div className="w-96 h-64 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center mb-6 bg-white">
                <div>
                  <div className="text-6xl text-gray-400 mb-4">📸</div>
                  <div className="text-gray-600 text-lg mb-2">Upload an image to get started</div>
                  <div className="text-gray-400 text-sm">Drag & drop or click to browse</div>
                </div>
              </div>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Choose Image
              </button>
            </div>
          ) : (
            <div className="max-w-4xl w-full">
              {/* Crop Interface */}
              <div className="mb-6 bg-white rounded-lg shadow-lg overflow-hidden">
                <ReactCrop
                  crop={crop}
                  onChange={(newCrop) => setCrop(newCrop)}
                  onComplete={(c) => setCompletedCrop(c)}
                  aspect={undefined}
                  minWidth={10}
                  minHeight={10}
                  keepSelection={true}
                >
                  <img
                    ref={imgRef}
                    src={image}
                    alt="Crop me"
                    style={{
                      maxWidth: '100%',
                      maxHeight: '500px',
                      objectFit: 'contain',
                    }}
                  />
                </ReactCrop>
                
                {/* Drag Indicator */}
                {isDragMode && (
                  <div className="absolute bottom-4 left-4 bg-black bg-opacity-75 text-white px-3 py-1 rounded text-sm">
                    Click and drag text to move
                  </div>
                )}
              </div>

              {/* Live Preview */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="text-center mb-4">
                  <div className="text-lg font-semibold text-gray-800 mb-1">
                    Live Preview
                  </div>
                  <div className="text-sm text-gray-600">
                    {SOCIAL_MEDIA_SIZES[selectedSocialSize].name} • {getCurrentOutputSize().width} × {getCurrentOutputSize().height} px
                  </div>
                </div>
                <div className="flex justify-center">
                  <canvas 
                    ref={previewCanvasRef} 
                    className="border-2 border-gray-200 rounded-lg shadow-sm max-w-full"
                    style={{ maxWidth: '500px', height: 'auto' }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Generated Result Modal */}
        {generatedImage && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 max-w-lg w-full mx-4 shadow-2xl">
              <h3 className="text-xl font-semibold mb-4 text-gray-900">Your Image is Ready!</h3>
              <img 
                src={generatedImage} 
                alt="Generated quote" 
                className="w-full rounded-lg mb-4 shadow-md"
              />
              <div className="flex space-x-3">
                <button 
                  onClick={downloadImage}
                  className="flex-1 bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition-colors font-medium"
                >
                  📥 Download Image
                </button>
                <button 
                  onClick={() => setGeneratedImage(null)}
                  className="flex-1 bg-gray-600 text-white py-3 px-4 rounded-lg hover:bg-gray-700 transition-colors font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Sidebar - Editor Panel */}
      <div className="w-80 bg-white border-l border-gray-200 pt-16 overflow-y-auto shadow-lg">
        {/* Panel Tabs */}
        <div className="flex border-b border-gray-200 bg-gray-50">
          <button
            onClick={() => setActivePanel('text')}
            className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
              activePanel === 'text' 
                ? 'border-b-2 border-blue-500 text-blue-600 bg-white' 
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            Text
          </button>
          <button
            onClick={() => setActivePanel('content')}
            className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
              activePanel === 'content' 
                ? 'border-b-2 border-blue-500 text-blue-600 bg-white' 
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            Content
          </button>
          <button
            onClick={() => setActivePanel('settings')}
            className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
              activePanel === 'settings' 
                ? 'border-b-2 border-blue-500 text-blue-600 bg-white' 
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            Settings
          </button>
        </div>

        <div className="p-6">
          {/* Text Panel */}
          {activePanel === 'text' && (
            <div className="space-y-6">
              {/* Add New Text Set Button */}
              <button className="w-full py-3 px-4 border border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-gray-400 hover:text-gray-700 transition-colors bg-gray-50 hover:bg-gray-100">
                + Add New Text Set
              </button>

              {/* Text Edit Section */}
              <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-gray-900">Edit Text</h3>
                  <button className="text-gray-400 hover:text-gray-600 transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>

                {/* Text Content */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Text Content</label>
                  {useCustomQuote ? (
                    <textarea
                      value={customQuote}
                      onChange={(e) => setCustomQuote(e.target.value)}
                      placeholder="Enter your text..."
                      className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      rows={3}
                    />
                  ) : (
                    <input
                      type="text"
                      value={selectedQuote}
                      onChange={(e) => setSelectedQuote(e.target.value)}
                      placeholder="Enter your text..."
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  )}
                  <div className="flex mt-2 bg-gray-100 rounded-md p-1">
                    <button
                      onClick={() => setUseCustomQuote(false)}
                      className={`px-3 py-1 text-xs rounded transition-colors ${
                        !useCustomQuote ? 'bg-blue-500 text-white shadow-sm' : 'text-gray-600 hover:text-gray-800'
                      }`}
                    >
                      Template
                    </button>
                    <button
                      onClick={() => setUseCustomQuote(true)}
                      className={`px-3 py-1 text-xs rounded transition-colors ${
                        useCustomQuote ? 'bg-blue-500 text-white shadow-sm' : 'text-gray-600 hover:text-gray-800'
                      }`}
                    >
                      Custom
                    </button>
                  </div>
                </div>

                {/* Font Family */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Font Family</label>
                  <select
                    value={selectedFont}
                    onChange={(e) => setSelectedFont(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                  >
                    {AVAILABLE_FONTS.map(font => (
                      <option key={font.id} value={font.id}>{font.name}</option>
                    ))}
                  </select>
                </div>

                {/* Font Size */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Font Size</label>
                  <div className="flex items-center space-x-3">
                    <input
                      type="range"
                      min="20"
                      max="100"
                      value={fontSize}
                      onChange={(e) => setFontSize(parseInt(e.target.value))}
                      className="flex-1 h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer slider"
                    />
                    <span className="text-sm text-gray-600 w-12 font-mono">{fontSize}px</span>
                  </div>
                </div>

                {/* Font Weight */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Font Weight</label>
                  <div className="flex items-center space-x-3">
                    <input
                      type="range"
                      min="100"
                      max="900"
                      step="100"
                      value={fontWeight}
                      onChange={(e) => setFontWeight(parseInt(e.target.value))}
                      className="flex-1 h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer slider"
                    />
                    <span className="text-sm text-gray-600 w-8 font-mono">{fontWeight}</span>
                  </div>
                </div>

                {/* Italic Style */}
                <div className="mb-4">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isItalic}
                      onChange={(e) => setIsItalic(e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Italic Style</span>
                  </label>
                </div>

                {/* Text Color */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Text Color</label>
                  <div className="flex items-center space-x-3">
                    <input
                      type="color"
                      value={fontColor}
                      onChange={(e) => setFontColor(e.target.value)}
                      className="w-12 h-10 border border-gray-300 rounded-lg cursor-pointer"
                    />
                    <input
                      type="text"
                      value={fontColor}
                      onChange={(e) => setFontColor(e.target.value)}
                      className="flex-1 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                    />
                  </div>
                </div>

                {/* Position Controls */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Position X</label>
                    <input
                      type="range"
                      min="-200"
                      max="200"
                      value={textPosition.x}
                      onChange={(e) => setTextPosition({ ...textPosition, x: parseInt(e.target.value) })}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="text-xs text-gray-500 text-center mt-1">{textPosition.x}px</div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Position Y</label>
                    <input
                      type="range"
                      min="-200"
                      max="200"
                      value={textPosition.y}
                      onChange={(e) => setTextPosition({ ...textPosition, y: parseInt(e.target.value) })}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="text-xs text-gray-500 text-center mt-1">{textPosition.y}px</div>
                  </div>
                </div>

                {/* Rotation */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Rotation</label>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    value={textRotation}
                    onChange={(e) => setTextRotation(parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="text-xs text-gray-500 text-center mt-1">{textRotation}°</div>
                </div>
              </div>
            </div>
          )}

          {/* Content Panel */}
          {activePanel === 'content' && (
            <div className="space-y-6">
              {/* Categories */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-3">Categories</h3>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(categories).map(([key, category]) => (
                    <button
                      key={key}
                      onClick={() => setSelectedCategory(key)}
                      className={`p-3 rounded-lg text-left transition-colors ${
                        selectedCategory === key 
                          ? 'bg-blue-50 border-2 border-blue-200 shadow-sm' 
                          : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                      }`}
                    >
                      <div className="text-lg mb-1">{category.emoji}</div>
                      <div className="text-sm font-medium">{category.name}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Languages */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-3">Language</h3>
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                >
                  {Object.entries(languages).map(([code, language]) => (
                    <option key={code} value={code}>{language.name}</option>
                  ))}
                </select>
              </div>

              {/* Quotes */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-3">Quotes</h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {quotes.map(quote => (
                    <button
                      key={quote.id}
                      onClick={() => {
                        setSelectedQuote(quote.text);
                        setUseCustomQuote(false);
                      }}
                      className={`w-full text-left p-3 rounded-lg transition-colors ${
                        selectedQuote === quote.text && !useCustomQuote
                          ? 'bg-blue-50 border border-blue-200 shadow-sm' 
                          : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                    >
                      <div className="text-sm">"{quote.text}"</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Settings Panel */}
          {activePanel === 'settings' && (
            <div className="space-y-6">
              {/* Custom Size */}
              {selectedSocialSize === 'custom' && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-3">Custom Size</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">Width</label>
                      <input
                        type="number"
                        value={customWidth}
                        onChange={(e) => setCustomWidth(parseInt(e.target.value) || 1080)}
                        className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">Height</label>
                      <input
                        type="number"
                        value={customHeight}
                        onChange={(e) => setCustomHeight(parseInt(e.target.value) || 1080)}
                        className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Text Effects */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-700 mb-3">Text Effects</h3>
                <div className="space-y-3">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={mirrorText}
                      onChange={(e) => setMirrorText(e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm">Mirror Text</span>
                  </label>
                </div>
              </div>

              {/* Reset */}
              <button
                onClick={() => {
                  setTextPosition({ x: 0, y: 0 });
                  setTextRotation(0);
                  setMirrorText(false);
                  setFontSize(48);
                  setFontColor('#000000');
                  setFontWeight(400);
                  setIsItalic(false);
                }}
                className="w-full py-3 px-4 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors border border-red-200"
              >
                Reset All Settings
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
