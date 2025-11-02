import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Save,
  ArrowRight,
  Building2,
  FileText,
  Tag,
  DollarSign,
} from "lucide-react";

const StartupInput = ({ onSubmit, currentStartup }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: currentStartup?.name || "",
    description: currentStartup?.description || "",
    industry: currentStartup?.industry || "",
    pitch: currentStartup?.pitch || "",
    funding: currentStartup?.funding || "",
    location: currentStartup?.location || "",
    teamSize: currentStartup?.teamSize || "",
    website: currentStartup?.website || "",
    tags: currentStartup?.tags || [],
  });

  const [newTag, setNewTag] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const industries = [
    "Technology",
    "Healthcare",
    "Finance",
    "Education",
    "E-commerce",
    "Manufacturing",
    "Real Estate",
    "Transportation",
    "Energy",
    "Media",
    "Food & Beverage",
    "Retail",
    "Consulting",
    "Other",
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()],
      }));
      setNewTag("");
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      onSubmit(formData);
      navigate("/");
    } catch (error) {
      console.error("Error submitting startup data:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid =
    formData.name &&
    formData.description &&
    formData.industry &&
    formData.pitch;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Startup Information
        </h1>
        <p className="text-lg text-gray-600">
          Provide details about your startup for comprehensive analysis
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Information */}
        <div className="card">
          <div className="flex items-center space-x-2 mb-6">
            <Building2 className="w-5 h-5 text-primary-600" />
            <h2 className="text-xl font-semibold text-gray-900">
              Basic Information
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Startup Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="input-field"
                placeholder="Enter your startup name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Industry *
              </label>
              <select
                name="industry"
                value={formData.industry}
                onChange={handleInputChange}
                className="input-field"
                required
              >
                <option value="">Select an industry</option>
                {industries.map((industry) => (
                  <option key={industry} value={industry}>
                    {industry}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                className="input-field"
                placeholder="City, Country"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Team Size
              </label>
              <select
                name="teamSize"
                value={formData.teamSize}
                onChange={handleInputChange}
                className="input-field"
              >
                <option value="">Select team size</option>
                <option value="1-5">1-5 employees</option>
                <option value="6-20">6-20 employees</option>
                <option value="21-50">21-50 employees</option>
                <option value="51-100">51-100 employees</option>
                <option value="100+">100+ employees</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Funding Stage
              </label>
              <select
                name="funding"
                value={formData.funding}
                onChange={handleInputChange}
                className="input-field"
              >
                <option value="">Select funding stage</option>
                <option value="Pre-seed">Pre-seed</option>
                <option value="Seed">Seed</option>
                <option value="Series A">Series A</option>
                <option value="Series B">Series B</option>
                <option value="Series C+">Series C+</option>
                <option value="Bootstrapped">Bootstrapped</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Website
              </label>
              <input
                type="url"
                name="website"
                value={formData.website}
                onChange={handleInputChange}
                className="input-field"
                placeholder="https://yourstartup.com"
              />
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="card">
          <div className="flex items-center space-x-2 mb-6">
            <FileText className="w-5 h-5 text-primary-600" />
            <h2 className="text-xl font-semibold text-gray-900">Description</h2>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Startup Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              className="input-field"
              placeholder="Describe what your startup does, its mission, and key value propositions..."
              required
            />
          </div>
        </div>

        {/* Pitch */}
        <div className="card">
          <div className="flex items-center space-x-2 mb-6">
            <DollarSign className="w-5 h-5 text-primary-600" />
            <h2 className="text-xl font-semibold text-gray-900">Pitch Text</h2>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Elevator Pitch *
            </label>
            <textarea
              name="pitch"
              value={formData.pitch}
              onChange={handleInputChange}
              rows={6}
              className="input-field"
              placeholder="Enter your elevator pitch or detailed pitch text. This will be used for keyword extraction and trend analysis..."
              required
            />
            <p className="text-sm text-gray-500 mt-2">
              This text will be analyzed to extract keywords for trend analysis
              and competition scoring.
            </p>
          </div>
        </div>

        {/* Tags */}
        <div className="card">
          <div className="flex items-center space-x-2 mb-6">
            <Tag className="w-5 h-5 text-primary-600" />
            <h2 className="text-xl font-semibold text-gray-900">Tags</h2>
          </div>

          <div className="space-y-4">
            <div className="flex space-x-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) =>
                  e.key === "Enter" && (e.preventDefault(), handleAddTag())
                }
                className="input-field flex-1"
                placeholder="Add a tag (e.g., AI, SaaS, Mobile)"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="btn-secondary"
              >
                Add Tag
              </button>
            </div>

            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="ml-2 text-primary-600 hover:text-primary-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!isFormValid || isSubmitting}
            className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <div className="loading-spinner"></div>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save & Continue</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default StartupInput;
