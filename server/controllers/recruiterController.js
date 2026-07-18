const admin = require('firebase-admin');

exports.getTalentPool = async (req, res) => {
  try {
    const db = admin.firestore();
    const usersSnapshot = await db.collection('users')
      .where('role', '==', 'student')
      .limit(50)
      .get();

    const talents = await Promise.all(usersSnapshot.docs.map(async (doc) => {
      const userData = doc.data();
      
      // Fetch skills from their certificates
      const certsSnapshot = await db.collection('certificates')
        .where('userId', '==', doc.id)
        .limit(10)
        .get();
      
      const allSkills = new Set();
      certsSnapshot.forEach(cert => {
        const certData = cert.data();
        if (certData.skills) {
          certData.skills.forEach(skill => allSkills.add(skill));
        }
      });

      return {
        id: doc.id,
        name: userData.name || 'Anonymous',
        username: userData.username || doc.id,
        college: userData.institution || 'N/A',
        skills: Array.from(allSkills),
        category: userData.category || 'Technical'
      };
    }));

    res.json(talents);
  } catch (error) {
    console.error("Recruiter talent pool error:", error);
    res.status(500).json({ error: "Failed to fetch talent pool" });
  }
};
