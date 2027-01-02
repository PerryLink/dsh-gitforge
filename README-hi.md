<div align="center">

# dsh-forge-git

**DSH के लिए एकीकृत GitLab और Gitee कोड-फोर्ज कनेक्टर: एंटरप्राइज़ कस्टम CA समर्थन, सीमित Diff ट्रंकेशन, `dsh-keyseam` प्रमाणीकरण और 3-स्तरीय रीड-ओनली सुरक्षा**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` के लिए निर्मित · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-gitlab-bot`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · **हिन्दी** · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## मुख्य विशेषताएँ

- **एकीकृत GitLab और Gitee रीड-ओनली ब्रिज**: एक ही टूलसेट से रिपॉजिटरी खोज, MR/PR सूची, Diff निरीक्षण, इश्यू ब्राउज़िंग, CI पाइपलाइन और रिमोट फ़ाइल रीडिंग प्रदान करता है।
- **एंटरप्राइज़ सेल्फ़-होस्टेड व कस्टम CA समर्थन**: `allowedHosts` अनुमति सूची व कस्टम CA PEM के साथ नेटिव `fetch` का उपयोग करता है और अनधिकृत SSRF लक्ष्यों को डिफ़ॉल्ट रूप से रोकता है।
- **3-स्तरीय डिफ़ॉल्ट रीड-ओनली सुरक्षा**: डिफ़ॉल्ट रूप से `readOnly: true` रहता है और केवल 6 रीड-ओनली टूल दिखाता है; राइट मोड में भी `gitforge_post_review` और `gitforge_update_issue` के लिए Fail-Closed `ctx.approval` आवश्यक है।
- **सीमित Diff व शून्य-प्लेनटेक्स्ट प्रमाणीकरण**: `gitforge_get_mr_diff` आउटपुट को `maxDiffBytes` (`8192` बाइट्स) तक सीमित रखता है और टोकन `dsh-keyseam` (`perrylinkSecret`) द्वारा होस्ट-साइड पर इंजेक्ट होते हैं।

## त्वरित शुरुआत

अपने DSH प्रोफ़ाइल में प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-forge-git
```

रीड-ओनली मोड में तुरंत `gitforge_search_repos`, `gitforge_list_mrs` और `gitforge_get_mr_diff` का उपयोग शुरू करें।

## अंतर्निहित टूल

| टूल | डिफ़ॉल्ट (`readOnly: true`) | उद्देश्य |
| --- | --- | --- |
| `gitforge_search_repos` | उपलब्ध (रीड-ओनली) | कॉन्फ़िगर किए गए GitLab और Gitee इंस्टेंस में रिपॉजिटरी खोजें। |
| `gitforge_list_mrs` | उपलब्ध (रीड-ओनली) | किसी रिपॉजिटरी के Merge Request / Pull Request सूचीबद्ध करें। |
| `gitforge_get_mr_diff` | उपलब्ध (रीड-ओनली) | `dsh-auto-review` संगत सीमित MR/PR Diff (`<= maxDiffBytes`) प्राप्त करें। |
| `gitforge_list_issues` | उपलब्ध (रीड-ओनली) | किसी रिपॉजिटरी के इश्यू सूचीबद्ध करें। |
| `gitforge_get_pipeline` | उपलब्ध (रीड-ओनली) | CI/CD पाइपलाइन स्थिति और जॉब मेटाडेटा जांचें। |
| `gitforge_get_file` | उपलब्ध (रीड-ओनली) | रिमोट रिपॉजिटरी से विशिष्ट ref पर फ़ाइल पढ़ें। |
| `gitforge_post_review` | छिपा हुआ (राइट मोड + अनुमोदन) | Fail-Closed `ctx.approval` के बाद कोड रिव्यू टिप्पणी पोस्ट करें। |
| `gitforge_update_issue` | छिपा हुआ (राइट मोड + अनुमोदन) | Fail-Closed `ctx.approval` के बाद इश्यू स्थिति, लेबल या टिप्पणी अपडेट करें। |

## कॉन्फ़िगरेशन

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | एकीकृत GitLab और Gitee कनेक्टर को सक्षम या अक्षम करें। |
| `readOnly` | `boolean` | `true` | 3-स्तरीय रीड-ओनली डिफ़ॉल्ट; `true` होने पर केवल 6 रीड-ओनली टूल उपलब्ध होते हैं। |
| `maxDiffBytes` | `number` | `8192` | मॉडल को लौटाए जाने वाले MR/PR Diff का अधिकतम बाइट बजट। |
| `perPage` | `number` | `20` | रिपॉजिटरी, MR/PR और इश्यू सूची कॉल के लिए डिफ़ॉल्ट पृष्ठ आकार। |
| `allowedHosts` | `string[]` | `[]` | अनुमत GitLab/Gitee होस्टनामों की वैकल्पिक सूची; बिना अनुमति वाले निजी/SSRF लक्ष्य अवरुद्ध रहते हैं। |

पूर्ण विवरण के लिए [docs/configuration.md](docs/configuration.md) देखें।

## इकोसिस्टम और सुरक्षा सीमा

- **क्रेडेंशियल अलगाव व SSRF गार्ड**: टोकन `dsh-keyseam` (`perrylinkSecret`) के माध्यम से होस्ट-साइड पर हल होते हैं और नेटवर्क निकास पर SSRF सुरक्षा लागू रहती है।
- **Fail-Closed राइट्स**: अनुमोदन अनुपलब्ध या अस्वीकृत होने पर रिव्यू पोस्ट या इश्यू अपडेट तुरंत रुक जाता है; `dsh-issues` और `dsh-auto-review` के साथ संगत।

## विकास और लाइसेंस

```bash
pnpm run check
```

टाइपचेक, बिल्ड, यूनिट टेस्ट, `G1–G8` गेट और 11-भाषा README सिंक जांच चलाता है। [docs/MARKET-en.md](docs/MARKET-en.md) और [LICENSE](LICENSE) देखें।
