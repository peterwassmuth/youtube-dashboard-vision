// Release builds ship an empty dashboard: the user creates their own categories and
// channels. The bundled list below is test data while developing or bug hunting, and
// is only included with VITE_SEED=test (npm run dev, electron:dev, electron:build:test).
const SHIP_BLANK = import.meta.env.PROD && import.meta.env.VITE_SEED !== 'test';

export const DEFAULT_CATEGORIES = SHIP_BLANK ? [] : [
  { id: 'ufo-disclosure', name: '🛸 UFO / Disclosure', key: 'ufo disclosure' },
  { id: 'news', name: '📰 News', key: 'news' },
  { id: 'interviews', name: '🎙️ Interviews', key: 'interviews' },
  { id: 'windows-technology', name: '🪟 Windows Technology', key: 'windows technology' },
  { id: 'linux-technology', name: '🐧 Linux Technology', key: 'linux technology' },
  { id: 'it-technology', name: '💻 IT & Technology', key: 'it technology' },
  { id: 'programming', name: '👨‍💻 Programming', key: 'programming' },
  { id: 'gadgets', name: '🔧 Gadgets & More', key: 'gadgets and more' },
  { id: 'pc-hardware', name: '🖥️ PC Hardware', key: 'pc hardware' },
  { id: 'ai-technology', name: '🤖 AI & Technology', key: 'ai technology' },
];

export const DEFAULT_CHANNELS = SHIP_BLANK ? [] : [
  // UFO / Disclosure
  { id: 'grant', name: 'Grant Cameron', url: 'https://www.youtube.com/@whitehouseufo', img: 'https://yt3.googleusercontent.com/ytc/AIdro_nM6JZ4LofOrLkEl_R2fyeS_3FUejVXt7wQ2bCLoklemw=s160-c-k-c0x00ffffff-no-rj', category: 'ufo disclosure' },
  { id: 'preston', name: 'Preston Dennett', url: 'https://www.youtube.com/@prestondennett577', img: 'https://yt3.googleusercontent.com/ytc/AIdro_kPF22VFByKA8J9Pbuhum7F8ELnTp5Ea98Jj9bHDtJcZw=s160-c-k-c0x00ffffff-no-rj', category: 'ufo disclosure' },
  { id: 'area52', name: 'Area52', url: 'https://www.youtube.com/@Area52Investigations', img: 'https://yt3.googleusercontent.com/bIActT2ClGcDS3tsK-5NicnhJggftNZsDjKue-Gza31bl5FVo72_rjlMEpDZbciDqOBxl-snGw=s160-c-k-c0x00ffffff-no-rj', category: 'ufo disclosure' },
  { id: 'storieslost', name: 'Stories Lost', url: 'https://www.youtube.com/@storieslost', img: 'https://yt3.googleusercontent.com/Uv7zFFqJ6874LSFNXNhU2o-CZKTSiylCyeUPRtXUM090Ki-aBeeRXDYVyWMMDLFcJTpLsuNSwWQ=s160-c-k-c0x00ffffff-no-rj', category: 'ufo disclosure' },
  { id: 'dolan', name: 'Richard Dolan', url: 'https://www.youtube.com/@RichardMDolan', img: 'https://yt3.googleusercontent.com/GsfO-4V6HT9bEIXkXvxBcYJQEWlQ6dUegiXwk6URLSd8B4FCu6sTjsRTAVpUAOILwgOIS8NJDA=s160-c-k-c0x00ffffff-no-rj', category: 'ufo disclosure' },
  { id: 'ShawnRyanShow', name: 'Shawn Ryan Show', url: 'https://www.youtube.com/@ShawnRyanShow', img: 'https://yt3.googleusercontent.com/Q4QU_fme2fF3UHscjdJcS7_GvyRHN7JFeZqt70KfbwCH3vYTBcQGnicQmWryd6zztyzSq9T37w=s160-c-k-c0x00ffffff-no-rj', category: 'ufo disclosure' },
  { id: 'MichaelSalla', name: 'Michael Salla', url: 'https://www.youtube.com/@MichaelSalla', img: 'https://yt3.googleusercontent.com/ytc/AIdro_nyiwR6Y3GcexJ7JA18PxhWbErS_AMaSrzPwrjEoW7OE0s=s160-c-k-c0x00ffffff-no-rj', category: 'ufo disclosure' },
  { id: 'ChrisLehtoF16', name: 'Lehto Files', url: 'https://www.youtube.com/@ChrisLehtoF16', img: 'https://yt3.googleusercontent.com/qub3CmnEDJ3j1qCbhPbzEldgS-PrKazJqPmYyc3JvykVTI_KEBad6wB3ehIWbxVvBa7rF4MDscw=s160-c-k-c0x00ffffff-no-rj', category: 'ufo disclosure' },
  { id: 'dannyjones', name: 'Danny Jones', url: 'https://www.youtube.com/@dannyjones', img: 'https://yt3.googleusercontent.com/MPoSQZ2fQIjriliOlHNLkPO7TB2Os0qHRpooOiwzysxSb6gJW2BSwYr_jVwP8HuIOC6ep0ZK=s160-c-k-c0x00ffffff-no-rj', category: 'ufo disclosure' },
  { id: 'UAPGerb', name: 'UAP Gerb', url: 'https://www.youtube.com/@UAPGerb', img: 'https://yt3.googleusercontent.com/o7scfJEg3MZBt6TpVvXCaWEuQEiKymmvNvxq3OJjwdNLfYNEHueVBY16I5_VdxVSZDXm3aY3lwk=s160-c-k-c0x00ffffff-no-rj', category: 'ufo disclosure' },
  // News
  { id: 'newsnation', name: 'NewsNation', url: 'https://www.youtube.com/@NewsNation', img: 'https://yt3.googleusercontent.com/tWgKmMIT4YwdmT0z5S1MN2bIvoFN8_RvIsAWZbLwQVIpq21RO-_Y4sDzVdpj9l6wWRRz8YeUSg=s160-c-k-c0x00ffffff-no-rj', category: 'news' },
  // Interviews
  { id: 'jesse', name: 'Jesse Michels', url: 'https://www.youtube.com/@JesseMichels', img: 'https://yt3.googleusercontent.com/6zUXelF5bf4NhjYp2lI3fxAsAI9sQmD9yoszqkELp-thWlxH5wvTLN72-bprSBg4AwE431lTG2c=s160-c-k-c0x00ffffff-no-rj', category: 'interviews' },
  // Windows Technology
  { id: 'wct', name: 'Windows, Computers and Technology', url: 'https://www.youtube.com/@WCT', img: 'https://yt3.googleusercontent.com/y0bud5ZD_s02My30MK2Aoptxj41G3NOnRpIiPToiC21EA7sudJGuS_KU21-91S8D-C0_qli54g=s160-c-k-c0x00ffffff-no-rj', category: 'windows technology' },
  { id: 'NicoKnowsTech', name: 'Nico Knows Tech', url: 'https://www.youtube.com/@NicoKnowsTech', img: 'https://yt3.googleusercontent.com/hB7Ot3paLClHA7UV__OBYJmTB9SRbYV-vjASpZtdNKlnUeu14kXUevaVGqOzBV0qSLiCIbUkdw=s160-c-k-c0x00ffffff-no-rj', category: 'windows technology' },
  { id: 'AskYourComputerGuy', name: 'Ask Your Computer Guy', url: 'https://www.youtube.com/@AskYourComputerGuy', img: 'https://yt3.googleusercontent.com/pEpbr_HPyP3KLfmrfLtxoDcllpgCXhtXNwF7PXJmkT9L4BzXeNCydiKM5mFH9V3GiSdDtqTt=s160-c-k-c0x00ffffff-no-rj', category: 'windows technology' },
  { id: 'askleonotenboom', name: 'Ask Leo!', url: 'https://www.youtube.com/@askleonotenboom', img: 'https://yt3.googleusercontent.com/7jA_og_2CKBsh47hWs4IMoKs1IqmCtiBu5YHX2IbMunX9muptmLvarODD0_lPmNFv2xl0GI7JA=s160-c-k-c0x00ffffff-no-rj', category: 'windows technology' },
  { id: 'CyberCPU', name: 'CyberCPU Tech', url: 'https://www.youtube.com/@CyberCPU', img: 'https://yt3.googleusercontent.com/rx0Zzaevq4Mor4dn2szOtlW3VL3MT_g80MpCpBk4L-62htJRo5ROAviEglzrDIP88sDMz8XPJ1Y=s160-c-k-c0x00ffffff-no-rj', category: 'windows technology' },
  { id: 'Britec09', name: 'Britec09', url: 'https://www.youtube.com/@Britec09', img: 'https://yt3.googleusercontent.com/ytc/AIdro_lZu4uGp7Tcu2UAdmxhDxVt63qyMTDpIJUIiXmklBkqiA4=s160-c-k-c0x00ffffff-no-rj', category: 'windows technology' },
  { id: 'Jayztwocents', name: 'JayzTwoCents', url: 'https://www.youtube.com/@Jayztwocents', img: 'https://yt3.googleusercontent.com/60ZHdHfspX1q6YI8_RW8Zz8fyR8Ne5aDHIwQ0TGN-vFkBWp5J1htI2VsLQQsnVoQbGhIxmJ3lQ=s160-c-k-c0x00ffffff-no-rj', category: 'windows technology' },
  { id: 'DavesGarage', name: "Dave's Garage", url: 'https://www.youtube.com/@DavesGarage', img: 'https://yt3.googleusercontent.com/pTIhLCFKZp121BcuKmBEe_MZE-YjTX8sr3ibRfxZPO50svq0ifQYmDExW-i0lRNZvC5GNr3Y=s160-c-k-c0x00ffffff-no-rj', category: 'windows technology' },
  { id: 'TheGrumpySysadmin', name: 'The Grumpy Sysadmin', url: 'https://www.youtube.com/@TheGrumpySysadmin', img: 'https://yt3.googleusercontent.com/BZHxUUKiVfUxZchot6lsHCKvj5Ah45hx-2tSSMfbx_V0HL02uVMrxk1an-HvTeDIJz_W7QwfRp4=s160-c-k-c0x00ffffff-no-rj', category: 'windows technology' },
  // Linux Technology
  { id: 'ExplainingComputers', name: 'ExplainingComputers', url: 'https://www.youtube.com/@ExplainingComputers', img: 'https://yt3.googleusercontent.com/yhQrTIa3XJ_Awl6RcnIgnKF1Ifmx-mudVcIkhqnz70e94eqOwVFqbTBX99uvWKjy_oebv846Tk4=s160-c-k-c0x00ffffff-no-rj', category: 'linux technology' },
  { id: 'CyberGizmo', name: 'DJ Ware', url: 'https://www.youtube.com/@CyberGizmo', img: 'https://yt3.googleusercontent.com/iAjsSTBNQpcxbAFznx0zFQN9TNMUNes1mSKkbKEL-u4vyL3lA9ny8YrvKuL5ekJiS451x2-lAw=s160-c-k-c0x00ffffff-no-rj', category: 'linux technology' },
  { id: 'davidbombal', name: 'David Bombal', url: 'https://www.youtube.com/@davidbombal', img: 'https://yt3.googleusercontent.com/BHBUxrUCPIYlg0k0m80ik0B72cSvovty6pLH6oQaBW3YsIigZrivjzK9J08BhNff5_xJkS2feQ=s160-c-k-c0x00ffffff-no-rj', category: 'linux technology' },
  { id: 'LearnLinuxTV', name: 'Learn Linux TV', url: 'https://www.youtube.com/@LearnLinuxTV', img: 'https://yt3.googleusercontent.com/mfgw9-hHFToOujVfKxwqvvg1hhqbzEPTj2otSrWfF9kB7baYbqyu8GqCykaUaviVj151ZThW=s160-c-k-c0x00ffffff-no-rj', category: 'linux technology' },
  // IT & Technology
  { id: 'christianlempa', name: 'Christian Lempa', url: 'https://www.youtube.com/@christianlempa/featured', img: 'https://yt3.googleusercontent.com/bCGRJiR-Xv6V-9iPGlOqV0wPJ836A2S5r-eQpdPVcGOAW_iRk9Dl3lfV1Hab_OlSfQubB30UIA=s160-c-k-c0x00ffffff-no-rj', category: 'it technology' },
  { id: 'ChrisTitusTech', name: 'Chris Titus Tech', url: 'https://www.youtube.com/@ChrisTitusTech/featured', img: 'https://yt3.googleusercontent.com/ZfxzyYBtuZRA4ju9t5veuPJJEs-UPkExpnkngHIMdw8KILfIKSmaoYJ6MTpQ5MXUkt5mFPpbBA=s160-c-k-c0x00ffffff-no-rj', category: 'it technology' },
  // Programming
  { id: 'freecodecamp', name: 'freeCodeCamp.org', url: 'https://www.youtube.com/@freecodecamp', img: 'https://yt3.googleusercontent.com/ytc/AIdro_lGRc-05M2OoE1ejQdxeFhyP7OkJg9h4Y-7CK_5je3QqFI=s160-c-k-c0x00ffffff-no-rj', category: 'programming' },
  { id: 'DaveGrayTeachesCode', name: 'Dave Gray', url: 'https://www.youtube.com/@DaveGrayTeachesCode', img: 'https://yt3.googleusercontent.com/Ki6y_thZRElVKoqzOUIGnihjRfVPkdVBqS0VsqNAbOl0sGAil5Zg_Dj0g2rftswpE_JCkGh2=s160-c-k-c0x00ffffff-no-rj', category: 'programming' },
  // Gadgets & More
  { id: 'unboxtherapy', name: 'Unbox Therapy', url: 'https://www.youtube.com/@unboxtherapy', img: 'https://yt3.googleusercontent.com/ytc/AIdro_mrdFKrYUtuMEqVUWPmtKSzy0weSdlawiMI2VPqP9yq1ks=s160-c-k-c0x00ffffff-no-rj', category: 'gadgets and more' },
  { id: 'mkbhd', name: 'MKBHD', url: 'https://www.youtube.com/@mkbhd', img: 'https://yt3.googleusercontent.com/qu4TmIaYUlS41-dJ9gZ7DUR3nilvmB5_11i6OKSdvNnBNiyOusZP1bMN6ICnuxtjFBb6ioKgRQ=s160-c-k-c0x00ffffff-no-rj', category: 'gadgets and more' },
  { id: 'mrwhosetheboss', name: 'Mrwhosetheboss', url: 'https://www.youtube.com/@Mrwhosetheboss', img: 'https://yt3.googleusercontent.com/QFI5OsUuSRHV-YpwksnVqpqWC19gjU55smnxPzLVU5Y5ohqKIkxq21nV_VfBJhvanYeMBot21A=s160-c-k-c0x00ffffff-no-rj', category: 'gadgets and more' },
  // PC Hardware
  { id: 'hardwareunboxed', name: 'Hardware Unboxed', url: 'https://www.youtube.com/@Hardwareunboxed', img: 'https://yt3.googleusercontent.com/ytc/AIdro_kXQj4ztRaGwJt_NY5NnbKJ2xppFk6LXaBk_w2xs7xCcw=s160-c-k-c0x00ffffff-no-rj', category: 'pc hardware' },
  // AI & Technology
  { id: 'andrejkarpathy', name: 'Andrej Karpathy', url: 'https://www.youtube.com/@AndrejKarpathy', img: 'https://yt3.googleusercontent.com/EIZrM9XbLLE29PfL3RR82OTC_Z4lrj85sf56TmaBwBI78tXmnJoLW_3gdINhY-2GUmit6utKbg=s160-c-k-c0x00ffffff-no-rj', category: 'ai technology' },
  { id: 'yannickilcher', name: 'Yannic Kilcher', url: 'https://www.youtube.com/@YannicKilcher', img: 'https://yt3.googleusercontent.com/o6w6QOHevR1X4rO--DN9PgZGj9TOIokhn_t_uAzY9J59vi0z9zce2FCpsYwGKRuoHaXT-5Zczg=s160-c-k-c0x00ffffff-no-rj', category: 'ai technology' },
  { id: 'twominutepapers', name: 'Two Minute Papers', url: 'https://www.youtube.com/@TwoMinutePapers', img: 'https://yt3.googleusercontent.com/fB96XKQmQUFWaN9bG6XGCVYSQq85wgOigf_zgCNa42z6G1lRXTZmtQ_D9CLCx8a23YoymnElxg=s160-c-k-c0x00ffffff-no-rj', category: 'ai technology' },
  { id: 'aiexplained', name: 'AI Explained', url: 'https://www.youtube.com/@aiexplained-official', img: 'https://yt3.googleusercontent.com/YtLD-_REHEDRluOPpgIRr4QCcuDmliaATtqbeHnLys2X5BaQ6u2ZqPruc1RXc9tqh05CVvmS4Uk=s160-c-k-c0x00ffffff-no-rj', category: 'ai technology' },
  { id: 'machinelearningstreettalk', name: 'Machine Learning Street Talk', url: 'https://www.youtube.com/@MachineLearningStreetTalk', img: 'https://yt3.googleusercontent.com/Hmbo54RbYDng0CzDfovHiA8aF3o9nii-QYSUle6Zl4SC8J6xZwpgVJEzkGKB14qsZpNyvm67gg=s160-c-k-c0x00ffffff-no-rj', category: 'ai technology' },
  { id: 'mreflow', name: 'Matt Wolfe', url: 'https://www.youtube.com/@mreflow', img: 'https://yt3.googleusercontent.com/xwd80QpMysseDzLfIWUZRTa2W25VNZiSYbczoGXrhMpMGMTPHf8hwFT081BUcy5MDlXi2t5jwg=s160-c-k-c0x00ffffff-no-rj', category: 'ai technology' },
  { id: 'matthewberman', name: 'Matthew Berman', url: 'https://www.youtube.com/@matthew_berman', img: 'https://yt3.googleusercontent.com/mFDfttRYYoQ7Py_ZQB5zV2_EMAeFYHdtP3iXI70bIa2OBtDwTaxpteUQKq1QZ8zyPatpk4mjQQ=s160-c-k-c0x00ffffff-no-rj', category: 'ai technology' },
  { id: 'theaigrid', name: 'TheAIGRID', url: 'https://www.youtube.com/@TheAiGrid', img: 'https://yt3.googleusercontent.com/A8JwJRBqNvKsZIgAeqTR6fmH5CyE4Xn4XeVmcD_Tola1Yb87iVQqIe7cAvtwirhaw-YnIA422A=s160-c-k-c0x00ffffff-no-rj', category: 'ai technology' },
  { id: 'sentdex', name: 'sentdex', url: 'https://www.youtube.com/@sentdex', img: 'https://yt3.googleusercontent.com/fF2tehENTO8ST4M5SS2ParIFSKxkHMZfMMFQHJoGXBwo3aPnxZNjNTHq73xiwr7FZrUOKfkjXRY=s160-c-k-c0x00ffffff-no-rj', category: 'ai technology' },
];

export const ACCENT_PRESETS = [
  { name: 'Red', color: '#ff0000' },
  { name: 'Crimson', color: '#dc143c' },
  { name: 'Orange', color: '#ff6600' },
  { name: 'Amber', color: '#ffaa00' },
  { name: 'Yellow', color: '#ffcc00' },
  { name: 'Lime', color: '#88cc00' },
  { name: 'Green', color: '#00cc44' },
  { name: 'Teal', color: '#00bbaa' },
  { name: 'Cyan', color: '#00cccc' },
  { name: 'Sky', color: '#0099ff' },
  { name: 'Blue', color: '#2962ff' },
  { name: 'Indigo', color: '#5533ff' },
  { name: 'Purple', color: '#9933cc' },
  { name: 'Pink', color: '#ff3399' },
  { name: 'Rose', color: '#ff3366' },
];
