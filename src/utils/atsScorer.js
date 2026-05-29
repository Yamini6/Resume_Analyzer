const STOP_WORDS = new Set([
  'about', 'above', 'after', 'again', 'against', 'all', 'along', 'also', 'although',
  'amp', 'and', 'any', 'are', 'aren', 'around', 'as', 'at', 'be', 'became', 'because',
  'become', 'becomes', 'been', 'before', 'being', 'below', 'between', 'both', 'but',
  'by', 'can', 'cannot', 'could', 'did', 'do', 'does', 'doing', 'don', 'down', 'during',
  'each', 'either', 'else', 'etc', 'ever', 'every', 'for', 'from', 'further', 'get',
  'give', 'go', 'had', 'has', 'have', 'having', 'he', 'her', 'here', 'hers', 'herself',
  'him', 'himself', 'his', 'how', 'however', 'if', 'in', 'into', 'is', 'isn', 'it',
  'its', 'itself', 'just', 'keep', 'least', 'like', 'made', 'make', 'many', 'may',
  'me', 'might', 'more', 'most', 'mostly', 'much', 'must', 'my', 'myself', 'never',
  'no', 'nor', 'not', 'of', 'off', 'often', 'on', 'once', 'only', 'or', 'other',
  'others', 'ought', 'our', 'ours', 'ourselves', 'out', 'over', 'own', 'rather', 'same',
  'see', 'seem', 'seemed', 'seeming', 'seems', 'shall', 'she', 'should', 'since', 'so',
  'some', 'someone', 'something', 'sometime', 'somewhere', 'still', 'such', 'than',
  'that', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'therefore',
  'these', 'they', 'this', 'those', 'through', 'throughout', 'thru', 'thus', 'to',
  'together', 'too', 'under', 'until', 'up', 'upon', 'us', 'very', 'via', 'was',
  'we', 'well', 'were', 'what', 'whatever', 'when', 'whence', 'whenever', 'where',
  'whereafter', 'whereas', 'whereby', 'wherein', 'whereupon', 'wherever', 'whether',
  'which', 'while', 'whither', 'who', 'whoever', 'whole', 'whom', 'whose', 'why',
  'will', 'with', 'within', 'without', 'would', 'yet', 'you', 'your', 'yours',
  'yourself', 'yourselves', 'experience', 'skills', 'working', 'highly', 'strong',
  'ability', 'years', 'development', 'software', 'engineer', 'engineering', 'role',
  'team', 'work', 'job', 'design', 'system', 'build', 'using', 'help', 'make', 'part'
])

function keywordMatch(resumeText, keyword) {
  // Exact match
  if (resumeText.includes(keyword)) return true;
  // Stem match: if keyword ends in 's', try without it (e.g. "pipelines" ? "pipeline")
  if (keyword.endsWith('s') && resumeText.includes(keyword.slice(0, -1))) return true;
  // Stem match: if keyword ends in 'ing', try base (e.g. "building" ? "build")
  if (keyword.endsWith('ing') && resumeText.includes(keyword.slice(0, -3))) return true;
  // Stem match: if keyword ends in 'ed', try base (e.g. "optimized" ? "optim")
  if (keyword.endsWith('ed') && resumeText.includes(keyword.slice(0, -2))) return true;
  return false;
}

export function atsScore(tailoredResume, jobDescription) {
  if (!jobDescription || !tailoredResume) {
    return { score: 0, matched: [], missing: [] }
  }

  // 1. Tokenize JD and extract words of length > 3
  const jdWords = jobDescription.toLowerCase().match(/\b[a-z]{4,}\b/g) || []
  
  // 2. Count frequencies of non-stop words
  const frequencyMap = {}
  jdWords.forEach(word => {
    if (!STOP_WORDS.has(word)) {
      frequencyMap[word] = (frequencyMap[word] || 0) + 1
    }
  })

  // 3. Sort by frequency to find top keywords
  const sortedKeywords = Object.entries(frequencyMap)
    .sort((a, b) => b[1] - a[1])
    .map(entry => entry[0])

  if (sortedKeywords.length === 0) {
    return { score: 0, matched: [], missing: [] }
  }

  // 4. Focus on top 35 core keywords in the job description
  const coreKeywords = sortedKeywords.slice(0, 35)

  // 5. Convert resume data to a single string for comparison
  const resumeText = (typeof tailoredResume === 'string' ? tailoredResume : JSON.stringify(tailoredResume)).toLowerCase()

  // 6. Partition keywords into matched and missing using keywordMatch
  const matched = []
  const missing = []

  coreKeywords.forEach(keyword => {
    if (keywordMatch(resumeText, keyword)) {
      matched.push(keyword)
    } else {
      missing.push(keyword)
    }
  })

  // 7. Calculate score
  const score = Math.round((matched.length / coreKeywords.length) * 100)

  return {
    score,
    matched,
    missing
  }
}
