// src/utils/ai.ts

/**
 * Utility functions for OpenAI integration.
 * In the future, this will analyze job postings to extract required skills, 
 * estimate reasonable budgets, or even draft initial proposals.
 */

// import OpenAI from 'openai';
// const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export function extractSkills(description: string): string {
    const text = description.toLowerCase();
    const availableSkills = [
        "react", "next.js", "nextjs", "node.js", "nodejs", "typescript", "javascript",
        "python", "django", "java", "spring", "c++", "c#", ".net",
        "ruby", "rails", "php", "laravel", "go", "rust", "sql",
        "mysql", "postgresql", "mongodb", "aws", "azure", "gcp",
        "docker", "kubernetes", "css", "html", "tailwind", "ui/ux",
        "figma", "openai", "ai", "machine learning", "data science",
        "seo", "marketing"
    ];

    const extracted = availableSkills.filter(skill => text.includes(skill));

    // Deduplicate common variations
    const finalSkills = new Set<string>();
    extracted.forEach(skill => {
        if (skill === 'nextjs' || skill === 'next.js') finalSkills.add('Next.js');
        else if (skill === 'nodejs' || skill === 'node.js') finalSkills.add('Node.js');
        else if (skill === 'react') finalSkills.add('React');
        else if (skill === 'typescript') finalSkills.add('TypeScript');
        else if (skill === 'javascript') finalSkills.add('JavaScript');
        else if (skill === 'python') finalSkills.add('Python');
        else if (skill === 'openai' || skill === 'ai') finalSkills.add('AI');
        else if (skill === 'ui/ux') finalSkills.add('UI/UX');
        else finalSkills.add(skill.charAt(0).toUpperCase() + skill.slice(1));
    });

    return Array.from(finalSkills).join(", ");
}

export async function analyzeJobPost(title: string, description: string) {
    // Mock AI response for now
    console.log(`Analyzing job: ${title}`);

    return {
        inferredSkills: ["Next.js", "OpenAI", "Prisma"],
        estimatedEffortHours: 40,
        complexity: "Medium",
        aiSuggestion: "This seems like an exciting generative AI project."
    };
}

export async function generateProposalDraft(jobDescription: string, freelancerProfile: string) {
    // Mock AI response for now
    console.log(`Drafting proposal...`);

    return {
        draft: `Hi there,\n\nI noticed your job posting. Based on my experience with ${freelancerProfile}, I believe I'd be a great fit to help you build this...\n\nBest,\nFreelancer`
    };
}

export function calculateMatchScore(freelancerSkills: string[], jobSkills: string | null): number {
    if (!jobSkills) return 0;
    if (freelancerSkills.length === 0) return 0;

    const jSkills = jobSkills.split(',').map(s => s.trim().toLowerCase());
    const fSkills = freelancerSkills.map(s => s.trim().toLowerCase());

    let matchCount = 0;
    for (const skill of jSkills) {
        if (fSkills.includes(skill)) matchCount++;
    }

    // Calculate percentage based on job's required skills
    const score = Math.round((matchCount / jSkills.length) * 100);
    return score > 100 ? 100 : score;
}
