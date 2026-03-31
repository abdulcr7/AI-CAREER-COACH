"use client";

import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import MDEditor from "@uiw/react-md-editor";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { saveResume } from "@/actions/resume";
import { EntryForm } from "./entry-form";
import useFetch from "@/hooks/use-fetch";
import { useUser } from "@clerk/nextjs";
import { entriesToMarkdown } from "@/app/lib/helper";
import { resumeSchema } from "@/app/lib/schema";
import html2pdf from "html2pdf.js/dist/html2pdf.min.js";

export default function ResumeBuilder({ initialContent }) {
  const [activeTab, setActiveTab] = useState("edit");
  const [previewContent, setPreviewContent] = useState(initialContent);
  const { user } = useUser();
  const [resumeMode, setResumeMode] = useState("preview");
  const [isGenerating, setIsGenerating] = useState(false);

  const { control, register, handleSubmit, watch, setValue } = useForm({
    resolver: zodResolver(resumeSchema),
    defaultValues: {
      contactInfo: {
        email: "ansarimasood256@gmail.com",
        mobile: "9152975824",
        linkedin: "https://www.linkedin.com/in/abdul-masood-cr7/",
      },
      summary: "",
      skills: "",
      experience: [],
      education: [],
      projects: [],
    },
  });

  const { loading: isSaving, fn: saveResumeFn } = useFetch(saveResume);
  const formValues = watch();

  useEffect(() => {
    if (activeTab === "edit") {
      const newContent = getCombinedContent();
      setPreviewContent(newContent);
    }
  }, [formValues, activeTab]);

  const getContactMarkdown = () => {
    const { contactInfo } = formValues;
    const parts = [];
    if (contactInfo.email) parts.push(`📧 ${contactInfo.email}`);
    if (contactInfo.mobile) parts.push(`📱 ${contactInfo.mobile}`);
    if (contactInfo.linkedin) parts.push(`💼 [LinkedIn](${contactInfo.linkedin})`);
    
    return `# ${user?.fullName?.toUpperCase() || "ABDUL MASOOD"}\n\n<div align="center">\n\n${parts.join("  |  ")}\n\n</div>\n\n---`;
  };

  const getCombinedContent = () => {
    const { summary, skills, experience, education, projects } = formValues;
    return [
      getContactMarkdown(),
      summary && `## OBJECTIVE\n\n${summary}`,
      skills && `## SKILLS & ABILITIES\n\n${skills}`,
      entriesToMarkdown(experience, "EXPERIENCE"),
      entriesToMarkdown(education, "EDUCATION"),
      entriesToMarkdown(projects, "PROJECTS"),
    ].filter(Boolean).join("\n\n");
  };

  const generatePDF = async () => {
    setIsGenerating(true);
    try {
      const element = document.getElementById("resume-pdf");
      const opt = {
        margin: [10, 10, 10, 10],
        filename: `${user?.fullName || "Resume"}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 3, useCORS: true, letterRendering: true },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        enableLinks: true, 
      };
      await html2pdf().set(opt).from(element).save();
    } catch (error) {
      console.error("PDF Error:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div data-color-mode="light" className="space-y-4">
      <div className="flex flex-col md:flex-row justify-between items-center gap-2">
        <h1 className="font-bold gradient-title text-5xl">Resume Builder</h1>
        <div className="space-x-2">
          <Button variant="destructive" onClick={handleSubmit(() => saveResumeFn(previewContent))} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save"}
          </Button>
          <Button onClick={generatePDF} disabled={isGenerating}>
            {isGenerating ? "Generating..." : "Download PDF"}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="edit">Form</TabsTrigger>
          <TabsTrigger value="preview">Markdown</TabsTrigger>
        </TabsList>

        <TabsContent value="edit">
          <form className="space-y-8">
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Contact Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border rounded-lg bg-muted/50">
                <Input {...register("contactInfo.email")} placeholder="Email" />
                <Input {...register("contactInfo.mobile")} placeholder="Mobile Number" />
                <Input {...register("contactInfo.linkedin")} placeholder="LinkedIn URL" />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Professional Objective</h3>
              <Controller name="summary" control={control} render={({ field }) => <Textarea {...field} className="h-32" />} />
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Skills & Abilities</h3>
              <Controller name="skills" control={control} render={({ field }) => <Textarea {...field} className="h-32" />} />
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Experience</h3>
              <Controller name="experience" control={control} render={({ field }) => <EntryForm type="Experience" entries={field.value} onChange={field.onChange} />} />
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Education</h3>
              <Controller 
                name="education" 
                control={control} 
                render={({ field }) => (
                  <EntryForm 
                    type="Education" 
                    entries={field.value} 
                    onChange={field.onChange}
                    labels={{ title: "Class / Degree", organization: "School / College Name", description: "Percentage / CGPA" }}
                  />
                )} 
              />
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Projects</h3>
              <Controller 
                name="projects" 
                control={control} 
                render={({ field }) => (
                  <EntryForm 
                    type="Project" 
                    entries={field.value} 
                    onChange={field.onChange}
                    labels={{ title: "Project Name", organization: "Tech Stack / Tools", description: "Project Description" }}
                  />
                )} 
              />
            </div>
          </form>
        </TabsContent>

        <TabsContent value="preview">
          <div className="border rounded-lg bg-white overflow-hidden">
            <MDEditor value={previewContent} onChange={setPreviewContent} height={800} preview={resumeMode} />
          </div>

          <div className="hidden">
  <div id="resume-pdf" style={{ padding: '40px', background: 'white', color: 'black', fontFamily: 'Arial, sans-serif' }}>
    <div style={{ textAlign: 'center', borderBottom: '2px solid black', paddingBottom: '10px', marginBottom: '20px' }}>
      <h1 style={{ margin: '0', fontSize: '26px', textTransform: 'uppercase', fontWeight: 'bold' }}>
        {user?.fullName?.toUpperCase() || "ABDUL MASOOD"}
      </h1>
      <div style={{ fontSize: '11px', marginTop: '8px', lineHeight: '1.5' }}>
        {formValues.contactInfo.email} | {formValues.contactInfo.mobile}
        {formValues.contactInfo.linkedin && (
          <div style={{ marginTop: '4px' }}>
            {/* Link fix: startsWith check ensures it's an absolute URL */}
            <a 
              href={formValues.contactInfo.linkedin.startsWith('http') 
                ? formValues.contactInfo.linkedin 
                : `https://${formValues.contactInfo.linkedin}`} 
              target="_blank" 
              rel="noopener noreferrer"
              style={{ color: '#0000EE', textDecoration: 'underline' }}
            >
              LinkedIn
            </a>
          </div>
        )}
      </div>
    </div>

              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <tbody>
                  {formValues.summary && (
                    <tr>
                      <td style={{ width: '160px', verticalAlign: 'top', fontWeight: 'bold', fontSize: '13px', padding: '10px 0', textTransform: 'uppercase' }}>OBJECTIVE</td>
                      <td style={{ verticalAlign: 'top', padding: '10px 0', fontSize: '12px', lineHeight: '1.6' }}>{formValues.summary}</td>
                    </tr>
                  )}
                  {formValues.skills && (
                    <tr>
                      <td style={{ width: '160px', verticalAlign: 'top', fontWeight: 'bold', fontSize: '13px', padding: '15px 0', textTransform: 'uppercase' }}>SKILLS & ABILITIES</td>
                      <td style={{ verticalAlign: 'top', padding: '15px 0', fontSize: '12px', lineHeight: '1.6', whiteSpace: 'pre-line' }}>{formValues.skills}</td>
                    </tr>
                  )}
                  {formValues.experience?.length > 0 && (
                    <tr>
                      <td style={{ width: '160px', verticalAlign: 'top', fontWeight: 'bold', fontSize: '13px', padding: '15px 0', textTransform: 'uppercase' }}>EXPERIENCE</td>
                      <td style={{ verticalAlign: 'top', padding: '15px 0', fontSize: '12px' }}>
                        {formValues.experience.map((exp, i) => (
                          <div key={i} style={{ marginBottom: '12px' }}>
                            <div style={{ fontWeight: 'bold' }}>{exp.title} {exp.title && exp.organization ? "@" : ""} {exp.organization}</div>
                            <div style={{ fontStyle: 'italic', marginBottom: '4px' }}>{exp.startDate} - {exp.current ? "Present" : exp.endDate}</div>
                            <div style={{ whiteSpace: 'pre-line', lineHeight: '1.5' }}>{exp.description}</div>
                          </div>
                        ))}
                      </td>
                    </tr>
                  )}
                  {formValues.education?.length > 0 && (
                    <tr>
                      <td style={{ width: '160px', verticalAlign: 'top', fontWeight: 'bold', fontSize: '13px', padding: '15px 0', textTransform: 'uppercase' }}>EDUCATION</td>
                      <td style={{ verticalAlign: 'top', padding: '15px 0', fontSize: '12px' }}>
                        {formValues.education.map((edu, i) => (
                          <div key={i} style={{ marginBottom: '10px' }}>
                            <div style={{ fontWeight: 'bold' }}>{edu.title} @ {edu.organization}</div>
                            <div>{edu.startDate} - {edu.endDate}</div>
                            {edu.description && <div style={{ marginTop: '2px' }}><strong>Result:</strong> {edu.description}</div>}
                          </div>
                        ))}
                      </td>
                    </tr>
                  )}
                  {formValues.projects?.length > 0 && (
                    <tr>
                      <td style={{ width: '160px', verticalAlign: 'top', fontWeight: 'bold', fontSize: '13px', padding: '15px 0', textTransform: 'uppercase' }}>PROJECTS</td>
                      <td style={{ verticalAlign: 'top', padding: '15px 0', fontSize: '12px' }}>
                        {formValues.projects.map((proj, i) => (
                          <div key={i} style={{ marginBottom: '12px' }}>
                            <div style={{ fontWeight: 'bold' }}>{proj.title} {proj.organization ? `(${proj.organization})` : ""}</div>
                            <div style={{ whiteSpace: 'pre-line', lineHeight: '1.5' }}>{proj.description}</div>
                          </div>
                        ))}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
