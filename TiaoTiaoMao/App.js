// 挑挑猫 APP - 完整5屏 React Native 代码
// 深蓝品牌色设计体系 · 无外部导航依赖 · 直接 npx expo start 运行

import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, StatusBar, SafeAreaView,
  ScrollView, TouchableOpacity, TextInput, Image, Animated, Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';

const { width } = Dimensions.get('window');
const PRIMARY = '#1a237e';
const PRIMARY_L = '#3949ab';
const ACCENT = '#ff7043';
const GOLD = '#ffd54f';
const BG = '#f5f7fa';
const CARD = '#ffffff';
const TEXT = '#1a1a2e';
const TEXT_S = '#6b7280';
const BORDER = '#e5e7eb';
const SUCCESS = '#10b981';

export default function App() {
  const [screen, setScreen] = useState('home');
  const [chatStep, setChatStep] = useState(0);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [compareList, setCompareList] = useState([0, 1]);

  const products = [
    { id:0, name:'康佳 K7J 护眼电视 65"', brand:'康佳', price:3299, oriPrice:4999, score:92, cat:'电视', tags:['护眼认证','4K高清','性价比高'], match:'92%', highlight:true, specs:{'屏幕尺寸':'65英寸','分辨率':'4K Ultra HD','刷新率':'120Hz','护眼认证':'✅ TÜV低蓝光认证','处理器':'四核A73','运行内存':'3GB + 32GB','能效':'新一级能效'} },
    { id:1, name:'海信 E8H 65" MiniLED', brand:'海信', price:6999, oriPrice:8999, score:88, cat:'电视', tags:['MiniLED','144Hz','游戏首选'], match:'88%', specs:{'屏幕尺寸':'65英寸','分辨率':'4K Ultra HD','刷新率':'144Hz','护眼认证':'低蓝光模式','处理器':'四核A73','运行内存':'4GB + 64GB','能效':'新一级能效'} },
    { id:2, name:'TCL T7H 65" 高色域', brand:'TCL', price:3999, oriPrice:5499, score:85, cat:'电视', tags:['高色域','性价比'], match:'85%', specs:{'屏幕尺寸':'65英寸','分辨率':'4K Ultra HD','刷新率':'120Hz','护眼认证':'TÜV认证','处理器':'四核A55','运行内存':'3GB + 32GB','能效':'新一级能效'} },
  ];

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => { Animated.timing(fadeAnim,{toValue:1,duration:300}).start(); return () => fadeAnim.setValue(0); }, [screen]);

  const renderHome = () => (
    <ScrollView style={{flex:1}} showsVerticalScrollIndicator={false}>
      {/* Hero Banner */}
      <LinearGradient colors={[PRIMARY, PRIMARY_L, '#5c6bc0']} style={s.hero}>
        <Text style={s.heroTitle}>挑挑猫 · 懂家电</Text>
        <Text style={s.heroSub}>更懂你</Text>
        <Text style={s.heroDesc}>AI智能推荐 · 中立不忽悠{'\n'}帮你避开营销噱头，选对不买贵</Text>
      </LinearGradient>

      {/* Search */}
      <View style={s.searchWrap}>
        <View style={s.searchBox}>
          <Ionicons name="search" size={18} color={TEXT_S} style={{marginRight:8}}/>
          <Text style={s.searchPlaceholder}>搜索电视、冰箱、洗衣机、空调…</Text>
        </View>
      </View>

      {/* AI Entry */}
      <TouchableOpacity style={s.aiEntry} onPress={()=>setScreen('chat')} activeOpacity={0.8}>
        <LinearGradient colors={[PRIMARY, PRIMARY_L]} style={s.aiAvatar}>
          <Text style={{fontSize:22}}>🤖</Text>
        </LinearGradient>
        <View style={{flex:1}}>
          <Text style={s.aiEntryTitle}>挑挑猫AI顾问</Text>
          <Text style={s.aiEntryDesc}>回答3个问题，给你最靠谱推荐 →</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={PRIMARY}/>
      </TouchableOpacity>

      {/* Category Grid */}
      <Text style={s.sectionTitle}>选购品类 <Text style={s.more}>全部4类 →</Text></Text>
      <View style={s.catGrid}>
        {[{emoji:'📺',label:'电视',scr:'result'},{emoji:'❄️',label:'冰箱'},{emoji:'👕',label:'洗衣机'},{emoji:'🌬️',label:'空调'}].map((c,i)=>(
          <TouchableOpacity key={i} style={s.catItem} onPress={()=>c.scr&&setScreen(c.scr)} activeOpacity={0.7}>
            <View style={[s.catIcon, i===0&&{backgroundColor:'#e3f2fd'}]}><Text style={{fontSize:28}}>{c.emoji}</Text></View>
            <Text style={s.catLabel}>{c.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Hot Recommendations */}
      <Text style={s.sectionTitle}>🔥 本周热门推荐 <Text style={s.more}>查看全部</Text></Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{paddingLeft:16}}>
        {products.map((p,i)=>(
          <TouchableOpacity key={p.id} style={s.hCard} onPress={()=>setScreen('detail')} activeOpacity={0.8}>
            <View style={[s.hCardImg, {backgroundColor: i===0?'#e3f2fd':i===1?'#fce4ec':'#e8f5e9'}]}>
              <Text style={{fontSize:50}}>📺</Text>
              <View style={s.matchBadge}><Text style={s.matchText}>匹配度{p.match}</Text></View>
            </View>
            <View style={s.hCardInfo}>
              <Text style={s.hCardName} numberOfLines={2}>{p.name}</Text>
              <Text style={s.hCardPrice}>¥{p.price.toLocaleString()}<Text style={{fontSize:11,fontWeight:'400'}}> 起</Text></Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Tips Card */}
      <View style={s.card}>
        <Text style={s.tipTitle}>⚠️ 这些参数都是营销噱头！</Text>
        <View style={{gap:6}}>
          {['电视「几千万色彩」— 8bit色深+抖动就能满足99%人',
            '冰箱「母婴专属空间」— 普通变温室换个名字价格翻倍',
            '洗衣机「AI智能洗」— 就是几个预设程序，别被忽悠'].map((t,i)=>(
            <Text key={i} style={s.tipItem}>🚫 <Text style={{fontWeight:'700'}}>{t.split('—')[0]}</Text>{'—'+t.split('—')[1]}</Text>
          ))}
        </View>
      </View>
      <View style={{height:20}}/>
    </ScrollView>
  );

  const renderChat = () => {
    const questions = [
      {q:'你主要用电视来做什么呢？', multi:true, opts:['📺 日常追剧','🎮 主机游戏','⚽ 看体育赛事','👨‍👩‍👧 全家共用','💼 办公/投屏']},
      {q:'你的预算范围大概是多少？', multi:false, opts:['3000元以下','3000-5000元','5000-8000元','8000元以上']},
      {q:'对护眼功能有要求吗？', multi:false, opts:['非常重要（有老人/孩子）','有一定要求','不太关心']},
    ];
    const progress = ((chatStep+1)/questions.length)*100;
    return (
      <View style={{flex:1}}>
        <View style={s.chatHeader}>
          <TouchableOpacity onPress={()=>setScreen('home')}><Ionicons name="arrow-back" size={22} color="#fff"/></TouchableOpacity>
          <View style={{alignItems:'center'}}>
            <Text style={s.chatTitle}>挑挑猫AI顾问</Text>
            <Text style={s.chatSub}>已为12,847人找到心仪家电</Text>
          </View>
          <View style={{width:22}}/>
        </View>
        <View style={s.progressWrap}>
          <View style={[s.progressFill, {width:`${progress}%`}]}/>
          <Text style={s.progressText}>第{chatStep+1}题 / 共{questions.length}题</Text>
        </View>
        <ScrollView style={{flex:1}} showsVerticalScrollIndicator={false} contentContainerStyle={{padding:16,gap:14}}>
          <View style={[s.chatMsg, {alignSelf:'flex-start'}]}>
            <Text>你好！我是挑挑猫AI顾问 🐱{'\n\n'}我会通过几个简单问题，帮你找到最适合的电视。{'\n'}不用担心，没有标准答案 😊</Text>
          </View>
          <View style={[s.chatMsg, {alignSelf:'flex-end',backgroundColor:PRIMARY}]}>
            <Text style={{color:'#fff'}}>好的，开始吧！</Text>
          </View>
          <View style={[s.chatMsg, {alignSelf:'flex-start'}]}>
            <Text style={{fontWeight:'700'}}>第{chatStep+1}题 · {questions[chatStep].q}</Text>
            {questions[chatStep].multi && <Text style={{fontSize:12,color:TEXT_S}}>{'\n'}(可多选)</Text>}
          </View>
        </ScrollView>
        <View style={s.chatOptions}>
          {questions[chatStep].opts.map((opt,i)=>(
            <TouchableOpacity key={i} style={[s.chatOpt, selectedTypes.includes(i)&&{backgroundColor:PRIMARY,borderColor:PRIMARY}]}
              onPress={()=>{
                if(questions[chatStep].multi){
                  setSelectedTypes(prev=>prev.includes(i)?prev.filter(x=>x!==i):[...prev,i]);
                } else {
                  if(chatStep<questions.length-1) setChatStep(chatStep+1);
                  else setScreen('result');
                }
              }} activeOpacity={0.7}>
              <Text style={{color:selectedTypes.includes(i)?'#fff':PRIMARY,fontSize:13,fontWeight:'500'}}>{opt}</Text>
            </TouchableOpacity>
          ))}
          {questions[chatStep].multi&&(
            <TouchableOpacity style={[s.chatOpt,{backgroundColor:PRIMARY,borderColor:PRIMARY}]}
              onPress={()=>chatStep<questions.length-1?setChatStep(chatStep+1):setScreen('result')} activeOpacity={0.7}>
              <Text style={{color:'#fff',fontSize:13,fontWeight:'600'}}>✅ 确认选择</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  const renderResult = () => (
    <View style={{flex:1}}>
      <LinearGradient colors={[PRIMARY, '#5c6bc0']} style={s.resultHeader}>
        <Text style={s.resultCount}>🎯 根据你的需求 · 为你精选</Text>
        <Text style={s.resultHeadline}>3款最匹配电视</Text>
        <Text style={s.resultSub}>匹配度 ≥ 85% · 价格区间 ¥3,299-6,999</Text>
      </LinearGradient>
      <View style={s.filterWrap}>
        {['综合推荐','价格优先','护眼优先','65英寸'].map((f,i)=>(
          <TouchableOpacity key={i} style={[s.filterChip, i===0&&s.filterChipActive]}><Text style={i===0?{color:PRIMARY,fontWeight:'600'}:{color:TEXT_S}}>{f}</Text></TouchableOpacity>
        ))}
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{padding:12,gap:12}}>
        {products.map((p,i)=>(
          <TouchableOpacity key={p.id} style={s.resultCard} onPress={()=>setScreen('detail')} activeOpacity={0.8}>
            {i===0&&<View style={s.bestBadge}><Text style={s.bestText}>🏆 最匹配</Text></View>}
            <View style={s.resultCardTop}>
              <View style={[s.resultImg, {backgroundColor: i===0?'#e3f2fd':i===1?'#fce4ec':'#e8f5e9'}]}>
                <Text style={{fontSize:44}}>📺</Text>
              </View>
              <View style={{flex:1}}>
                <View style={[s.brandTag, {backgroundColor: i===0?'#e8eaf6':i===1?'#fce4ec':'#e8f5e9'}]}>
                  <Text style={{fontSize:10,fontWeight:'700',color: i===0?PRIMARY:'#c62828'}}>{p.brand}</Text>
                </View>
                <Text style={s.pName} numberOfLines={2}>{p.name}</Text>
                <View style={s.scoreRow}>
                  <Text style={{color:GOLD,letterSpacing:1}}>{'★★★★★'.slice(0,Math.floor(p.score/20))}</Text>
                  <Text style={s.scoreNum}>{p.score}分</Text>
                </View>
                <View style={{flexDirection:'row',flexWrap:'wrap',gap:4,marginTop:4}}>
                  {p.tags.map((t,j)=>(<Text key={j} style={s.hlTag}>{t}</Text>))}
                </View>
                <View style={s.priceRow}>
                  <Text style={s.priceMain}>¥{p.price.toLocaleString()}</Text>
                  <Text style={s.priceOri}>¥{p.oriPrice.toLocaleString()}</Text>
                </View>
              </View>
            </View>
            <View style={s.resultCardBottom}>
              <TouchableOpacity style={s.actionBtn} onPress={()=>setCompareList([0,1])}><Text style={{color:PRIMARY,fontWeight:'600'}}>📊 详细对比</Text></TouchableOpacity>
              <TouchableOpacity style={[s.actionBtn,{borderLeftWidth:1,borderColor:BORDER}]}><Text style={{color:ACCENT,fontWeight:'600'}}>🔖 看最低价</Text></TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderDetail = () => {
    const p = products[0];
    return (
      <View style={{flex:1}}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Hero */}
          <View style={s.detailHero}>
            <TouchableOpacity style={s.backBtn} onPress={()=>setScreen('result')}>
              <Ionicons name="arrow-back" size={20} color="#fff"/>
            </TouchableOpacity>
            <Text style={{fontSize:70}}>📺</Text>
            <View style={s.matchHeroBadge}><Text style={s.matchHeroText}>🎯 匹配度 92% · 强烈推荐</Text></View>
          </View>
          {/* Info */}
          <View style={s.detailInfo}>
            <View style={[s.detailBrand,{backgroundColor:'#e8eaf6'}]}><Text style={{fontSize:10,fontWeight:'700',color:PRIMARY}}>{p.brand} · 电视</Text></View>
            <Text style={s.detailName}>{p.name}</Text>
            <Text style={s.detailSummary}>专为孩子和老人设计的护眼电视，低蓝光认证+环境光感应，久看不累眼。4K分辨率+全面屏，性价比之选。</Text>
          </View>
          {/* Price */}
          <View style={s.priceBox}>
            <View>
              <Text style={s.priceBig}><Text style={{fontSize:16}}>¥</Text>{p.price.toLocaleString()}</Text>
              <Text style={s.priceNote}>历史最低价 · 比上次降价 ¥400</Text>
            </View>
            <View style={{alignItems:'flex-end'}}>
              <View style={s.couponTag}><Text style={{fontSize:11,color:'#e65100',fontWeight:'700'}}>🏷️ 领券立减200</Text></View>
              <Text style={{fontSize:11,color:TEXT_S,marginTop:4}}>更新于今天</Text>
            </View>
          </View>
          {/* AI Review */}
          <View style={s.aiReview}>
            <Text style={s.aiReviewLabel}>🤖 挑挑猫AI点评</Text>
            <Text style={s.aiReviewText}>
              康佳K7J是2026年主推的护眼电视，<Text style={{fontWeight:'700',color:SUCCESS}}>低蓝光认证是真材实料</Text>，不是营销噱头。65英寸+4K在3300元价位几乎没有对手。{'\n\n'}
              <Text style={{fontWeight:'700'}}>适合人群：</Text>有孩子/老人的家庭，日常追剧，预算3000-4000元。{'\n'}
              <Text style={{fontWeight:'700'}}>注意：</Text>亮度不算高，强光下观看体验一般；游戏玩家建议加钱上144Hz款。
            </Text>
          </View>
          {/* Specs */}
          <Text style={[s.sectionTitle,{paddingTop:4}]}>📐 关键参数</Text>
          {Object.entries(p.specs).map(([k,v],i)=>(
            <View key={k} style={s.specRow}><Text style={s.specKey}>{k}</Text><Text style={s.specVal}>{v}</Text></View>
          ))}
          {/* Price Chart Placeholder */}
          <Text style={[s.sectionTitle,{paddingTop:0}]}>📉 7日价格趋势</Text>
          <View style={s.chartBox}>
            <Text style={{fontSize:13,fontWeight:'700',marginBottom:8}}>近7日最低价走势</Text>
            <View style={s.chartBars}>
              {[3499,3599,3299,3399,3299,3299,3299].map((price,i)=>(
                <View key={i} style={[s.chartBar, {height: `${40+Math.random()*40}%`, backgroundColor: price===3299?ACCENT:PRIMARY_L}]}/>
              ))}
            </View>
            <Text style={{fontSize:11,color:SUCCESS,fontWeight:'600',marginTop:8}}>✅ 当前为历史最低价，建议入手！</Text>
          </View>
          {/* Purchase Channels */}
          <Text style={[s.sectionTitle,{paddingTop:0}]}>🛒 购买渠道</Text>
          {[{name:'京东自营',note:'正品保障 · 次日达',price:p.price},{name:'天猫旗舰店',note:'官方授权 · 赠品丰富',price:p.price+200}].map((ch,i)=>(
            <View key={i} style={s.channelCard}>
              <Ionicons name="storefront" size={22} color={PRIMARY}/>
              <View style={{flex:1,marginLeft:10}}>
                <Text style={{fontSize:13,fontWeight:'700'}}>{ch.name}</Text>
                <Text style={{fontSize:11,color:TEXT_S}}>{ch.note}</Text>
              </View>
              <Text style={{color:ACCENT,fontWeight:'700',fontSize:14}}>¥{ch.price.toLocaleString()} →</Text>
            </View>
          ))}
          <View style={{height:80}}/>
        </ScrollView>
        {/* Bottom Bar */}
        <View style={s.bottomBar}>
          <TouchableOpacity style={s.bottomBtnOutline}><Text style={{color:PRIMARY,fontWeight:'600',fontSize:14}}>📊 加入对比</Text></TouchableOpacity>
          <TouchableOpacity style={s.bottomBtnSolid}><Text style={{color:'#fff',fontWeight:'700',fontSize:14}}>🔖 看最低价</Text></TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderCompare = () => (
    <View style={{flex:1}}>
      <LinearGradient colors={[PRIMARY, '#5c6bc0']} style={s.compareHeader}>
        <Text style={{fontSize:15,fontWeight:'700',color:'#fff',textAlign:'center'}}>📊 产品对比</Text>
        <Text style={{fontSize:12,color:'rgba(255,255,255,0.8)',textAlign:'center',marginTop:4}}>康佳 K7J vs 海信 E8H · 客观参数对比</Text>
      </LinearGradient>
      {/* Product Row */}
      <View style={s.compareProdRow}>
        {[products[0],products[1]].map((p,i)=>(
          <View key={p.id} style={s.compareProdCol}>
            <Text style={{fontSize:36}}>📺</Text>
            <Text style={[s.compareProdName,{color:i===0?PRIMARY:'#c62828'}]} numberOfLines={2}>{p.name.replace(' 65"','')}</Text>
            <Text style={s.compareProdPrice}>¥{p.price.toLocaleString()}</Text>
          </View>
        ))}
      </View>
      {/* Table */}
      <Text style={{fontSize:12,color:TEXT_S,fontWeight:'600',paddingHorizontal:16,marginBottom:8}}>参数对比</Text>
      {[
        ['匹配度', '92分 🏆', '88分'],
        ['价格', '¥3,299 ✅', '¥6,999'],
        ['背光类型', '直下式LED', 'MiniLED 🏆'],
        ['刷新率', '120Hz', '144Hz 🏆'],
        ['护眼认证', 'TÜV认证 🏆', '低蓝光模式'],
        ['峰值亮度', '400 nits', '1200 nits 🏆'],
        ['色域', '90% DCI-P3', '98% DCI-P3 🏆'],
        ['内存', '3GB+32GB', '4GB+64GB 🏆'],
        ['性价比', '⭐⭐⭐⭐⭐ 🏆', '⭐⭐⭐'],
      ].map(([key,v1,v2],i)=>(
        <View key={key} style={[s.cmpRow, i%2===0&&{backgroundColor:'#f8f9ff'}]}>
          <Text style={s.cmpKey}>{key}</Text>
          <Text style={[s.cmpVal, v1.includes('🏆')&&{color:SUCCESS,fontWeight:'700'}]}>{v1}</Text>
          <Text style={[s.cmpVal, v2.includes('🏆')&&{color:SUCCESS,fontWeight:'700'}]}>{v2}</Text>
        </View>
      ))}
      {/* AI Suggestion */}
      <View style={s.aiCmpBox}>
        <Text style={s.aiCmpTitle}>🤖 挑挑猫AI购买建议</Text>
        <Text style={s.aiCmpText}>
          <Text style={{fontWeight:'700'}}>选康佳 K7J：</Text>预算有限、有孩子/老人需要护眼、日常追剧为主。性价比极高。{'\n\n'}
          <Text style={{fontWeight:'700'}}>选海信 E8H：</Text>预算充足、主机游戏玩家、追求极致画质。{'\n\n'}
          <Text style={{fontWeight:'700'}}>挑挑猫结论：</Text>综合你的需求，<Text style={{color:PRIMARY,fontWeight:'700'}}>康佳 K7J 更适合你</Text>。
        </Text>
        <View style={s.winnerBadge}><Text style={{color:'#fff',fontSize:12,fontWeight:'700'}}>🏆 推荐：康佳 K7J</Text></View>
      </View>
      <View style={{height:20}}/>
    </View>
  );

  // Main Render
  return (
    <SafeAreaView style={{flex:1,backgroundColor:PRIMARY}}>
      <ExpoStatusBar barStyle="light-content" backgroundColor={PRIMARY}/>
      <Animated.View style={{flex:1,opacity:fadeAnim}}>
        {screen==='home'&&renderHome()}
        {screen==='chat'&&renderChat()}
        {screen==='result'&&renderResult()}
        {screen==='detail'&&renderDetail()}
        {screen==='compare'&&renderCompare()}
      </Animated.View>
      {/* Tab Bar */}
      <View style={s.tabBar}>
        {[
          {key:'home', icon:'home', label:'首页'},
          {key:'chat', icon:'chatbubble-ellipses', label:'问诊'},
          {key:'result', icon:'list', label:'推荐'},
          {key:'profile', icon:'person', label:'我的'},
        ].map((t)=>(
          <TouchableOpacity key={t.key} style={s.tabItem} onPress={()=>setScreen(t.key)} activeOpacity={0.7}>
            {t.key==='home'?<Ionicons name={screen==='home'?'home':'home-outline'} size={22} color={screen==='home'?PRIMARY:TEXT_S}/>
             :t.key==='chat'?<Ionicons name={screen==='chat'?'chatbubble-ellipses':'chatbubble-ellipses-outline'} size={22} color={screen==='chat'?PRIMARY:TEXT_S}/>
             :t.key==='result'?<Ionicons name="list" size={22} color={screen==='result'?PRIMARY:TEXT_S}/>
             :<Ionicons name={screen==='profile'?'person':'person-outline'} size={22} color={screen==='profile'?PRIMARY:TEXT_S}/>}
            <Text style={[s.tabLabel, screen===t.key&&{color:PRIMARY,fontWeight:'600'}]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  // Hero
  hero: { padding:24, paddingTop:16, borderBottomLeftRadius:24, borderBottomRightRadius:24 },
  heroTitle: { color:'#fff', fontSize:22, fontWeight:'800', lineHeight:30 },
  heroSub: { color:'#fff', fontSize:22, fontWeight:'800', marginBottom:8 },
  heroDesc: { color:'rgba(255,255,255,0.85)', fontSize:13, lineHeight:20 },

  // Search
  searchWrap: { marginHorizontal:16, marginTop:-20, marginBottom:12, zIndex:2 },
  searchBox: { flexDirection:'row', alignItems:'center', backgroundColor:CARD, borderRadius:25, padding:14, paddingLeft:20, shadowColor:PRIMARY, shadowOffset:{width:0,height:2}, shadowOpacity:0.1, shadowRadius:8, elevation:4 },
  searchPlaceholder: { color:TEXT_S, fontSize:14 },

  // AI Entry
  aiEntry: { flexDirection:'row', alignItems:'center', margin:16, marginTop:4, padding:14, backgroundColor:CARD, borderRadius:16, shadowColor:PRIMARY, shadowOffset:{width:0,height:2}, shadowOpacity:0.08, shadowRadius:8, elevation:3 },
  aiAvatar: { width:44, height:44, borderRadius:22, alignItems:'center', justifyContent:'center', marginRight:12 },
  aiEntryTitle: { fontSize:14, fontWeight:'700', color:PRIMARY },
  aiEntryDesc: { fontSize:12, color:TEXT_S, marginTop:2 },

  // Section
  sectionTitle: { fontSize:16, fontWeight:'700', color:TEXT, padding:16, paddingBottom:8, paddingTop:16 },
  more: { fontSize:13, color:PRIMARY, fontWeight:'500' },

  // Category
  catGrid: { flexDirection:'row', paddingHorizontal:16, gap:10 },
  catItem: { flex:1, alignItems:'center', gap:4 },
  catIcon: { width:56, height:56, borderRadius:16, alignItems:'center', justifyContent:'center', backgroundColor:'#f0f0f0' },
  catLabel: { fontSize:11, color:TEXT, fontWeight:'500' },

  // Horizontal Card
  hCard: { width:160, backgroundColor:CARD, borderRadius:16, shadowColor:PRIMARY, shadowOffset:{width:0,height:2}, shadowOpacity:0.08, shadowRadius:8, elevation:3, marginRight:12, overflow:'hidden' },
  hCardImg: { height:110, alignItems:'center', justifyContent:'center' },
  matchBadge: { position:'absolute', top:8, right:8, backgroundColor:ACCENT, borderRadius:10, paddingHorizontal:6, paddingVertical:2 },
  matchText: { color:'#fff', fontSize:10, fontWeight:'700' },
  hCardInfo: { padding:10 },
  hCardName: { fontSize:13, fontWeight:'600', lineHeight:18 },
  hCardPrice: { fontSize:16, fontWeight:'800', color:ACCENT, marginTop:4 },

  // Tips
  card: { margin:16, marginTop:0, padding:16, backgroundColor:CARD, borderRadius:16, shadowColor:PRIMARY, shadowOffset:{width:0,height:2}, shadowOpacity:0.08, shadowRadius:8, elevation:3 },
  tipTitle: { fontSize:14, fontWeight:'700', color:PRIMARY, marginBottom:8 },
  tipItem: { fontSize:13, lineHeight:22, color:TEXT },

  // Chat
  chatHeader: { flexDirection:'row', alignItems:'center', justifyContent:'space-between', padding:14, backgroundColor:PRIMARY },
  chatTitle: { color:'#fff', fontSize:15, fontWeight:'600' },
  chatSub: { color:'rgba(255,255,255,0.7)', fontSize:11 },
  progressWrap: { padding:12, paddingTop:8, gap:6 },
  progressFill: { height:4, backgroundColor:ACCENT, borderRadius:2 },
  progressText: { fontSize:11, color:TEXT_S, fontWeight:'500' },
  chatMsg: { maxWidth:'85%', padding:12, borderRadius:18, backgroundColor:CARD, shadowColor:PRIMARY, shadowOffset:{width:0,height:1}, shadowOpacity:0.08, shadowRadius:4, elevation:2 },
  chatOptions: { flexDirection:'row', flexWrap:'wrap', gap:8, padding:12 },
  chatOpt: { paddingHorizontal:14, paddingVertical:8, borderRadius:20, borderWidth:1.5, borderColor:PRIMARY, backgroundColor:CARD },

  // Result
  resultHeader: { padding:20, paddingTop:12 },
  resultCount: { color:'rgba(255,255,255,0.8)', fontSize:13 },
  resultHeadline: { color:'#fff', fontSize:20, fontWeight:'800', marginTop:4 },
  resultSub: { color:'rgba(255,255,255,0.7)', fontSize:12, marginTop:6 },
  filterWrap: { flexDirection:'row', gap:8, padding:12, backgroundColor:CARD, borderBottomWidth:1, borderColor:BORDER },
  filterChip: { paddingHorizontal:12, paddingVertical:6, borderRadius:18, backgroundColor:BG },
  filterChipActive: { backgroundColor:'#e8eaf6', borderWidth:1, borderColor:PRIMARY },
  resultCard: { backgroundColor:CARD, borderRadius:16, shadowColor:PRIMARY, shadowOffset:{width:0,height:2}, shadowOpacity:0.08, shadowRadius:8, elevation:3, marginHorizontal:12 },
  bestBadge: { position:'absolute', top:14, left:14, backgroundColor:GOLD, borderRadius:8, paddingHorizontal:8, paddingVertical:2, zIndex:2 },
  bestText: { color:'#e65100', fontSize:10, fontWeight:'800' },
  resultCardTop: { flexDirection:'row', padding:14, gap:12 },
  resultImg: { width:90, height:90, borderRadius:12, alignItems:'center', justifyContent:'center' },
  pName: { fontSize:14, fontWeight:'600', lineHeight:20 },
  scoreRow: { flexDirection:'row', alignItems:'center', gap:6, marginTop:6 },
  scoreNum: { fontSize:13, fontWeight:'700', color:PRIMARY },
  hlTag: { fontSize:10, fontWeight:'500', backgroundColor:'#e8f5e9', color:'#2e7d32', paddingHorizontal:6, paddingVertical:2, borderRadius:8 },
  priceRow: { flexDirection:'row', alignItems:'baseline', gap:6, marginTop:6 },
  priceMain: { fontSize:20, fontWeight:'800', color:ACCENT },
  priceOri: { fontSize:12, color:'#9e9e9e', textDecorationLine:'line-through' },
  resultCardBottom: { flexDirection:'row', borderTopWidth:1, borderColor:BORDER },
  actionBtn: { flex:1, padding:10, alignItems:'center', justifyContent:'center' },

  // Detail
  detailHero: { height:240, backgroundColor:PRIMARY, alignItems:'center', justifyContent:'center', gap:8, position:'relative' },
  backBtn: { position:'absolute', top:50, left:16, width:36, height:36, borderRadius:18, backgroundColor:'rgba(255,255,255,0.2)', alignItems:'center', justifyContent:'center' },
  matchHeroBadge: { backgroundColor:'rgba(255,215,0,0.9)', borderRadius:20, paddingHorizontal:14, paddingVertical:4 },
  matchHeroText: { color:'#e65100', fontSize:13, fontWeight:'800' },
  detailInfo: { padding:18, backgroundColor:CARD },
  detailBrand: { alignSelf:'flex-start', paddingHorizontal:8, paddingVertical:2, borderRadius:6, marginBottom:6 },
  detailName: { fontSize:20, fontWeight:'800', lineHeight:28, color:TEXT },
  detailSummary: { fontSize:13, color:TEXT_S, marginTop:6, lineHeight:20 },
  priceBox: { margin:14, padding:14, backgroundColor:'#fff8e1', borderRadius:12, borderWidth:1, borderColor:'#ffe082', flexDirection:'row', justifyContent:'space-between', alignItems:'flex-end' },
  priceBig: { fontSize:28, fontWeight:'900', color:ACCENT },
  priceNote: { fontSize:11, color:TEXT_S },
  couponTag: { backgroundColor:'#fff3e0', paddingHorizontal:8, paddingVertical:4, borderRadius:8 },
  aiReview: { margin:14, padding:14, backgroundColor:'#e8eaf6', borderRadius:12, borderLeftWidth:4, borderLeftColor:PRIMARY },
  aiReviewLabel: { fontSize:12, fontWeight:'700', color:PRIMARY, marginBottom:6 },
  aiReviewText: { fontSize:13, lineHeight:22, color:TEXT },
  specRow: { flexDirection:'row', padding:10, paddingHorizontal:20, borderBottomWidth:1, borderColor:'#f0f0f0' },
  specKey: { width:90, color:TEXT_S, fontSize:13 },
  specVal: { flex:1, fontWeight:'500', fontSize:13, color:TEXT },
  chartBox: { margin:14, padding:14, backgroundColor:CARD, borderRadius:12, shadowColor:PRIMARY, shadowOffset:{width:0,height:2}, shadowOpacity:0.08, shadowRadius:8, elevation:3 },
  chartBars: { flexDirection:'row', alignItems:'flex-end', gap:4, height:80, paddingTop:10 },
  chartBar: { flex:1, borderRadius:3, minHeight:20 },
  channelCard: { flexDirection:'row', alignItems:'center', margin:14, marginTop:0, marginBottom:8, padding:12, backgroundColor:CARD, borderRadius:12, shadowColor:PRIMARY, shadowOffset:{width:0,height:2}, shadowOpacity:0.08, shadowRadius:8, elevation:3 },

  // Bottom Bar
  bottomBar: { position:'absolute', bottom:0, left:0, right:0, height:64, backgroundColor:CARD, borderTopWidth:1, borderColor:BORDER, flexDirection:'row', alignItems:'center', paddingHorizontal:16, gap:12, paddingBottom:8 },
  bottomBtnOutline: { flex:1, padding:10, borderRadius:25, borderWidth:1.5, borderColor:PRIMARY, alignItems:'center' },
  bottomBtnSolid: { flex:1.5, padding:10, borderRadius:25, backgroundColor:ACCENT, alignItems:'center', shadowColor:ACCENT, shadowOffset:{width:0,height:4}, shadowOpacity:0.3, shadowRadius:8, elevation:4 },

  // Compare
  compareHeader: { padding:16, paddingTop:12 },
  compareProdRow: { flexDirection:'row', backgroundColor:CARD, padding:12, borderBottomWidth:2, borderColor:BORDER },
  compareProdCol: { flex:1, alignItems:'center', padding:8 },
  compareProdName: { fontSize:11, fontWeight:'600', textAlign:'center', lineHeight:16, marginTop:4 },
  compareProdPrice: { fontSize:15, fontWeight:'800', color:ACCENT, marginTop:4 },
  cmpRow: { flexDirection:'row', padding:10, paddingHorizontal:16, borderBottomWidth:1, borderColor:'#f0f0f0' },
  cmpKey: { width:90, fontSize:12, color:TEXT_S, fontWeight:'500' },
  cmpVal: { flex:1, fontSize:13, color:TEXT },
  aiCmpBox: { margin:16, padding:16, backgroundColor:'#e8eaf6', borderRadius:16, borderLeftWidth:4, borderLeftColor:PRIMARY },
  aiCmpTitle: { fontSize:14, fontWeight:'700', color:PRIMARY, marginBottom:8 },
  aiCmpText: { fontSize:13, lineHeight:24, color:TEXT },
  winnerBadge: { alignSelf:'flex-start', marginTop:8, backgroundColor:ACCENT, borderRadius:12, paddingHorizontal:12, paddingVertical:4 },

  // Tab Bar
  tabBar: { height:60, backgroundColor:CARD, flexDirection:'row', borderTopWidth:1, borderColor:BORDER, paddingBottom:4 },
  tabItem: { flex:1, alignItems:'center', justifyContent:'center', gap:2 },
  tabLabel: { fontSize:10, color:TEXT_S },
});
