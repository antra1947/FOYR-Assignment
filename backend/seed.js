import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Item from './models/Item.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await Item.deleteMany({});
    console.log('Cleared existing data');

    const root = await Item.create({ name: 'Root', type: 'folder', parentId: null });

    const documents = await Item.create({ name: 'Documents', type: 'folder', parentId: root._id });
    const pictures = await Item.create({ name: 'Pictures', type: 'folder', parentId: root._id });
    const projects = await Item.create({ name: 'Projects', type: 'folder', parentId: root._id });
    const downloads = await Item.create({ name: 'Downloads', type: 'folder', parentId: root._id });

    await Item.create({ name: 'Resume_2026.pdf', type: 'file', parentId: documents._id, size: '245 KB', extension: 'pdf' });
    await Item.create({ name: 'CoverLetter_Fractal.docx', type: 'file', parentId: documents._id, size: '89 KB', extension: 'docx' });
    await Item.create({ name: 'Tax_Returns_2025.pdf', type: 'file', parentId: documents._id, size: '156 KB', extension: 'pdf' });
    
    const work = await Item.create({ name: 'Work_2026', type: 'folder', parentId: documents._id });
    await Item.create({ name: 'Q1_Report_2026.xlsx', type: 'file', parentId: work._id, size: '512 KB', extension: 'xlsx' });
    await Item.create({ name: 'Annual_Presentation_2026.pptx', type: 'file', parentId: work._id, size: '3.2 MB', extension: 'pptx' });
    await Item.create({ name: 'Meeting_Notes_March.docx', type: 'file', parentId: work._id, size: '45 KB', extension: 'docx' });

    const personal = await Item.create({ name: 'Personal', type: 'folder', parentId: documents._id });
    await Item.create({ name: 'Passport_Scan.pdf', type: 'file', parentId: personal._id, size: '1.2 MB', extension: 'pdf' });
    await Item.create({ name: 'Insurance_Policy.pdf', type: 'file', parentId: personal._id, size: '890 KB', extension: 'pdf' });

    await Item.create({ name: 'Vacation_Goa_2026.jpg', type: 'file', parentId: pictures._id, size: '2.1 MB', extension: 'jpg' });
    await Item.create({ name: 'Family_Wedding.png', type: 'file', parentId: pictures._id, size: '1.8 MB', extension: 'png' });
    await Item.create({ name: 'Birthday_Party.jpg', type: 'file', parentId: pictures._id, size: '3.4 MB', extension: 'jpg' });
    
    const screenshots = await Item.create({ name: 'Screenshots', type: 'folder', parentId: pictures._id });
    await Item.create({ name: 'Assignment_Submission.png', type: 'file', parentId: screenshots._id, size: '456 KB', extension: 'png' });
    await Item.create({ name: 'Code_Error_Fix.png', type: 'file', parentId: screenshots._id, size: '389 KB', extension: 'png' });
    await Item.create({ name: 'Design_Mockup.png', type: 'file', parentId: screenshots._id, size: '678 KB', extension: 'png' });

    const webApp = await Item.create({ name: 'FileExplorer_MEVN', type: 'folder', parentId: projects._id });
    await Item.create({ name: 'index.html', type: 'file', parentId: webApp._id, size: '12 KB', extension: 'html' });
    await Item.create({ name: 'styles.css', type: 'file', parentId: webApp._id, size: '8 KB', extension: 'css' });
    await Item.create({ name: 'app.js', type: 'file', parentId: webApp._id, size: '24 KB', extension: 'js' });
    await Item.create({ name: 'README.md', type: 'file', parentId: webApp._id, size: '5 KB', extension: 'md' });
    
    const src = await Item.create({ name: 'src', type: 'folder', parentId: webApp._id });
    await Item.create({ name: 'main.js', type: 'file', parentId: src._id, size: '15 KB', extension: 'js' });
    await Item.create({ name: 'utils.js', type: 'file', parentId: src._id, size: '6 KB', extension: 'js' });
    await Item.create({ name: 'api.js', type: 'file', parentId: src._id, size: '8 KB', extension: 'js' });

    const components = await Item.create({ name: 'components', type: 'folder', parentId: src._id });
    await Item.create({ name: 'TreeItem.vue', type: 'file', parentId: components._id, size: '12 KB', extension: 'vue' });
    await Item.create({ name: 'FileExplorer.vue', type: 'file', parentId: components._id, size: '9 KB', extension: 'vue' });

    const mobileApp = await Item.create({ name: 'ReactNative_App', type: 'folder', parentId: projects._id });
    await Item.create({ name: 'App.jsx', type: 'file', parentId: mobileApp._id, size: '18 KB', extension: 'jsx' });
    await Item.create({ name: 'package.json', type: 'file', parentId: mobileApp._id, size: '2 KB', extension: 'json' });
    await Item.create({ name: 'app.json', type: 'file', parentId: mobileApp._id, size: '1 KB', extension: 'json' });

    const mlProject = await Item.create({ name: 'ML_DataAnalysis', type: 'folder', parentId: projects._id });
    await Item.create({ name: 'model.py', type: 'file', parentId: mlProject._id, size: '45 KB', extension: 'py' });
    await Item.create({ name: 'dataset.csv', type: 'file', parentId: mlProject._id, size: '2.5 MB', extension: 'csv' });
    await Item.create({ name: 'requirements.txt', type: 'file', parentId: mlProject._id, size: '1 KB', extension: 'txt' });

    await Item.create({ name: 'Node_Modules.zip', type: 'file', parentId: downloads._id, size: '125 MB', extension: 'zip' });
    await Item.create({ name: 'VS_Code_Setup.exe', type: 'file', parentId: downloads._id, size: '89 MB', extension: 'exe' });
    await Item.create({ name: 'MongoDB_Installer.msi', type: 'file', parentId: downloads._id, size: '156 MB', extension: 'msi' });

    console.log('Database seeded successfully with 2026 data!');
    console.log('Total items created: 50+');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();