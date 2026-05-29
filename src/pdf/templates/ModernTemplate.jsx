import React from 'react'
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 10,
    lineHeight: 1.25,
    padding: 36, // 0.5 in margins
    color: '#1e293b' // slate-800
  },
  // Centered Header Block Lock with spacing updates
  header: {
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: 14, // Spacing before Professional Summary
    width: '100%'
  },
  name: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 18,
    color: '#0f172a',
    letterSpacing: -0.25,
    marginBottom: 16,
    textTransform: 'uppercase'
  },
    subtitle: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 9.5,
    color: '#334155',
    marginBottom: 4
  },
  contactRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    fontSize: 8.5,
    color: '#475569',
    marginTop: 4 // Add spacing to prevent contact row from feeling cramped
  },
  contactItem: {
    marginHorizontal: 4
  },
  // Section Titles
  sectionTitle: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 12,
    marginBottom: 6,
    color: '#0f172a',
    borderBottomWidth: 0.5,
    borderBottomColor: '#94a3b8',
    paddingBottom: 2
  },
  summary: {
    fontSize: 10,
    marginBottom: 6,
    textAlign: 'justify'
  },
  // Work Experience Block
  experienceBlock: {
    marginBottom: 10 // Spacing between jobs
  },
  jobHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 1
  },
  jobCompanyAndTitle: {
    fontSize: 10,
    color: '#0f172a'
  },
  jobDates: {
    fontFamily: 'Helvetica',
    fontSize: 9.5,
    color: '#475569',
    textAlign: 'right'
  },
  location: {
    fontSize: 8.5,
    fontFamily: 'Helvetica-Oblique',
    color: '#64748b',
    marginBottom: 4
  },
  // Bullet point formatting
  bulletList: {
    marginTop: 1
  },
  bulletItem: {
    flexDirection: 'row',
    marginBottom: 3.5, // 3-4px bullet to bullet spacing
    paddingLeft: 6
  },
  bulletDot: {
    width: 10,
    fontSize: 10,
    color: '#334155',
    marginTop: -1.5
  },
  bulletText: {
    flex: 1,
    fontSize: 10,
    textAlign: 'justify',
    color: '#334155'
  },
  // Skills Category Format (Nested Text, bold label, items inline)
  skillsGrid: {
    flexDirection: 'column',
    marginTop: 1
  },
  skillsRow: {
    flexDirection: 'row',
    marginBottom: 3.5,
    paddingLeft: 6
  },
  skillsParagraph: {
    fontSize: 10,
    color: '#334155',
    textAlign: 'justify'
  },
  skillsLabel: {
    fontFamily: 'Helvetica-Bold',
    color: '#0f172a'
  },
  skillsValue: {
    color: '#334155'
  },
  // Projects Block
  projectBlock: {
    marginBottom: 8
  },
  projectHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 3
  },
  projectName: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 10,
    color: '#0f172a'
  },
  projectStack: {
    fontFamily: 'Helvetica-Oblique',
    color: '#475569',
    fontSize: 9
  },
  // Education Block
  educationBlock: {
    marginBottom: 4
  },
  eduHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 1
  },
  eduSchoolRow: {
    flexDirection: 'row',
    fontSize: 8.5,
    color: '#475569',
    marginTop: 1
  },
  eduDegree: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 10,
    color: '#0f172a'
  },
  eduSchool: {
    fontFamily: 'Helvetica-Bold'
  }
})

// Regex to identify and strip legacy corrupted bullet prefixes
const CORRUPT_BULLET_REGEX = /^[\u00fd\u00fe\u00fc\u00ff\ufffd\u2022\u00b7\u00a7\s\-_•·§]+\s*/;

export default function ModernTemplate({ data }) {
  if (!data) return null

  // Dynamically extract contact details
  const { location, email, phone, linkedin, github } = data.contact || {}

  // Clean URL strings dynamically for compact layout representation
  const displayLinkedin = linkedin ? linkedin.replace(/^https?:\/\/(www\.)?/, '') : ''
  const displayGithub = github ? github.replace(/^https?:\/\/(www\.)?/, '') : ''

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        
        {/* Header Block Center Lock with visual separator line */}
        <View style={styles.header}>
          <Text style={styles.name}>{data.name}</Text>
          
          <Text style={styles.subtitle}>{data.title}</Text>
          <View style={styles.contactRow}>
            {location && <Text>{location}</Text>}
            {location && email && <Text style={styles.contactItem}> | </Text>}
            {email && <Text>{email}</Text>}
            {email && phone && <Text style={styles.contactItem}> | </Text>}
            {phone && <Text>{phone}</Text>}
            {phone && linkedin && <Text style={styles.contactItem}> | </Text>}
            {linkedin && <Text>{displayLinkedin}</Text>}
            {linkedin && github && <Text style={styles.contactItem}> | </Text>}
            {github && <Text>{displayGithub}</Text>}
          </View>
        </View>

        {/* Professional Summary */}
        {data.summary && (
          <View>
            <Text style={styles.sectionTitle}>Professional Summary</Text>
            <Text style={styles.summary}>{data.summary}</Text>
          </View>
        )}

        {/* Skills - Bulleted Category Paragraphs via Nested Text */}
        {data.skills && (
          <View>
            <Text style={styles.sectionTitle}>Skills</Text>
            <View style={styles.skillsGrid}>
              {Object.entries(data.skills).map(([category, items]) => {
                if (!items || items.length === 0) return null
                
                const formattedLabel = category
                  .replace(/([A-Z])/g, ' $1')
                  .replace(/^./, str => str.toUpperCase())
                  .trim()

                const itemsText = Array.isArray(items) ? items.join(', ') : items

                return (
                  <View key={category} style={styles.skillsRow}>
                    <Text style={styles.skillsParagraph}>
                      <Text style={{ color: '#0f172a' }}>   </Text>
                      <Text style={styles.skillsLabel}>{formattedLabel}: </Text>
                      <Text style={styles.skillsValue}>{itemsText}</Text>
                    </Text>
                  </View>
                )
              })}
            </View>
          </View>
        )}

        {/* Key Achievements */}
        {data.achievements && data.achievements.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Key Achievements</Text>
            <View style={styles.bulletList}>
              {data.achievements.map((ach, idx) => (
                <View key={idx} style={styles.bulletItem}>
                  <Text style={styles.bulletDot}>{"\u2022"}</Text>
                  <Text style={styles.bulletText}>
                    {ach.replace(CORRUPT_BULLET_REGEX, '').trim()}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Work Experience */}
        {data.experience && data.experience.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Work Experience</Text>
            {data.experience.map((job, idx) => (
              <View key={idx} style={styles.experienceBlock}>
                {/* Space Between Header Row */}
                <View style={styles.jobHeaderRow}>
                  <Text style={styles.jobCompanyAndTitle}>
                    <Text style={{ fontFamily: 'Helvetica-Bold' }}>{job.company}</Text>
                    <Text style={{ color: '#64748b' }}> | </Text>
                    <Text style={{ fontFamily: 'Helvetica-Bold' }}>{job.title}</Text>
                  </Text>
                  <Text style={styles.jobDates}>{job.dates}</Text>
                </View>
                {/* Location Line */}
                <View style={{ marginBottom: 4 }}>
                  <Text style={styles.location}>{job.location || "Hyderabad, India"}</Text>
                </View>
                
                <View style={styles.bulletList}>
                  {job.bullets.map((bullet, bIdx) => (
                    <View key={bIdx} style={styles.bulletItem}>
                      <Text style={styles.bulletDot}>{"\u2022"}</Text>
                      <Text style={styles.bulletText}>
                        {bullet.replace(CORRUPT_BULLET_REGEX, '').trim()}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Projects */}
        {data.projects && data.projects.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Projects</Text>
            {data.projects.map((proj, idx) => (
              <View key={idx} style={styles.projectBlock}>
                <View style={styles.projectHeaderRow}>
                  <Text style={styles.projectName}>{proj.name}</Text>
                  {proj.stack && (
                    <Text style={styles.projectStack}>
                      [{proj.stack.join(', ')}]
                    </Text>
                  )}
                </View>
                
                <View style={styles.bulletList}>
                  {proj.bullets.map((bullet, bIdx) => (
                    <View key={bIdx} style={styles.bulletItem}>
                      <Text style={styles.bulletDot}>{"\u2022"}</Text>
                      <Text style={styles.bulletText}>
                        {bullet.replace(CORRUPT_BULLET_REGEX, '').trim()}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Education */}
        {data.education && data.education.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Education</Text>
            {data.education.map((edu, idx) => (
              <View key={idx} style={styles.educationBlock}>
                <View style={styles.eduHeaderRow}>
                  <Text style={styles.eduDegree}>{edu.degree}</Text>
                  <Text style={styles.jobDates}>{edu.dates}</Text>
                </View>
                <View style={styles.eduSchoolRow}>
                  <Text style={styles.eduSchool}>{edu.institution}, {edu.location}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

      </Page>
    </Document>
  )
}




