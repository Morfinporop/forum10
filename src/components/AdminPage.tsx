import { useState, useRef } from 'react';
import { useForumStore } from '../store';

export default function AdminPage() {
  const {
    currentUser, isAdmin, categories, channels, posts, users, roles, labels,
    addCategory, deleteCategory, addChannel, deleteChannel,
    addRole, deleteRole, addLabel, deleteLabel, setUserRole
  } = useForumStore();

  const [tab, setTab] = useState<'categories' | 'users' | 'roles' | 'labels'>('categories');
  
  // Category form
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catIcon, setCatIcon] = useState('');
  const catIconRef = useRef<HTMLInputElement>(null);

  // Channel form
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [chanName, setChanName] = useState('');
  const [chanDesc, setChanDesc] = useState('');

  // Role form
  const [roleName, setRoleName] = useState('');
  const [roleColor, setRoleColor] = useState('#ffffff');
  const [roleIcon, setRoleIcon] = useState('ph:user-fill');
  const [rolePriority, setRolePriority] = useState(10);

  // Label form
  const [labelName, setLabelName] = useState('');
  const [labelColor, setLabelColor] = useState('#22c55e');
  const [labelIcon, setLabelIcon] = useState('ph:check-circle-fill');

  if (!isAdmin()) {
    return (
      <div className="glass rounded-2xl p-8 text-center animate-fade-in">
        <img
          src="https://api.iconify.design/ph:lock-fill.svg?color=white"
          alt=""
          className="w-16 h-16 mx-auto mb-4 opacity-20"
        />
        <h1 className="text-2xl font-bold mb-2">Доступ запрещён</h1>
        <p className="text-white/60">У вас нет прав для доступа к этой странице</p>
      </div>
    );
  }

  const handleCatIconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCatIcon(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleCreateCategory = async () => {
    if (!catName.trim()) return;
    await addCategory({ name: catName, description: catDesc, icon: catIcon });
    setCatName('');
    setCatDesc('');
    setCatIcon('');
  };

  const handleCreateChannel = async () => {
    if (!chanName.trim() || !selectedCategory) return;
    await addChannel({ categoryId: selectedCategory, name: chanName, description: chanDesc });
    setChanName('');
    setChanDesc('');
  };

  const handleCreateRole = async () => {
    if (!roleName.trim()) return;
    await addRole({
      name: roleName,
      color: roleColor,
      icon: roleIcon,
      priority: rolePriority,
      permissions: ['create_posts', 'reply']
    });
    setRoleName('');
    setRoleColor('#ffffff');
    setRoleIcon('ph:user-fill');
    setRolePriority(10);
  };

  const handleCreateLabel = async () => {
    if (!labelName.trim()) return;
    await addLabel({ name: labelName, color: labelColor, icon: labelIcon });
    setLabelName('');
    setLabelColor('#22c55e');
    setLabelIcon('ph:check-circle-fill');
  };

  const usersList = Object.values(users);

  const tabs = [
    { id: 'categories', label: 'Разделы', icon: 'ph:folders-fill' },
    { id: 'users', label: 'Пользователи', icon: 'ph:users-fill' },
    { id: 'roles', label: 'Роли', icon: 'ph:shield-fill' },
    { id: 'labels', label: 'Метки', icon: 'ph:tag-fill' }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="glass rounded-2xl p-6">
        <h1 className="text-2xl font-bold mb-6">Управление форумом</h1>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-white/5 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold">{categories.length}</p>
            <p className="text-sm text-white/50">Разделов</p>
          </div>
          <div className="bg-white/5 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold">{channels.length}</p>
            <p className="text-sm text-white/50">Каналов</p>
          </div>
          <div className="bg-white/5 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold">{posts.length}</p>
            <p className="text-sm text-white/50">Тем</p>
          </div>
          <div className="bg-white/5 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold">{usersList.length}</p>
            <p className="text-sm text-white/50">Пользователей</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                tab === t.id ? 'bg-white text-black' : 'bg-white/10 hover:bg-white/20'
              }`}
            >
              <img 
                src={`https://api.iconify.design/${t.icon}.svg?color=${tab === t.id ? 'black' : 'white'}`} 
                alt="" 
                className="w-4 h-4" 
              />
              {t.label}
            </button>
          ))}
        </div>

        {/* Categories tab */}
        {tab === 'categories' && (
          <div className="space-y-6">
            {/* Create category */}
            <div className="bg-white/5 rounded-xl p-4">
              <h3 className="font-semibold mb-4">Создать раздел</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-white/50 block mb-1">Название</label>
                  <input
                    type="text"
                    value={catName}
                    onChange={e => setCatName(e.target.value)}
                    placeholder="Название раздела"
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-white/30 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-sm text-white/50 block mb-1">Описание</label>
                  <input
                    type="text"
                    value={catDesc}
                    onChange={e => setCatDesc(e.target.value)}
                    placeholder="Описание"
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-white/30 transition-colors"
                  />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-4">
                <div>
                  <label className="text-sm text-white/50 block mb-1">Иконка</label>
                  <input
                    ref={catIconRef}
                    type="file"
                    accept="image/*"
                    onChange={handleCatIconUpload}
                    className="hidden"
                  />
                  <button
                    onClick={() => catIconRef.current?.click()}
                    className="w-16 h-16 rounded-lg bg-white/10 hover:bg-white/20 transition-colors flex items-center justify-center overflow-hidden"
                  >
                    {catIcon ? (
                      <img src={catIcon} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <img src="https://api.iconify.design/ph:image-fill.svg?color=white" alt="" className="w-6 h-6 opacity-50" />
                    )}
                  </button>
                </div>
                <button
                  onClick={handleCreateCategory}
                  disabled={!catName.trim()}
                  className="px-6 py-2 bg-white text-black rounded-lg font-medium hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-5"
                >
                  Создать раздел
                </button>
              </div>
            </div>

            {/* Categories list */}
            <div className="space-y-4">
              {categories.map(cat => {
                const catChannels = channels.filter(c => c.categoryId === cat.id);
                const isExpanded = selectedCategory === cat.id;

                return (
                  <div key={cat.id} className="bg-white/5 rounded-xl overflow-hidden">
                    <div className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {cat.icon ? (
                          <img src={cat.icon} alt="" className="w-10 h-10 rounded-lg object-cover" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
                            <img src="https://api.iconify.design/ph:folder-fill.svg?color=white" alt="" className="w-5 h-5 opacity-70" />
                          </div>
                        )}
                        <div>
                          <h4 className="font-semibold">{cat.name}</h4>
                          <p className="text-sm text-white/50">{cat.description || 'Нет описания'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-white/40">{catChannels.length} каналов</span>
                        <button
                          onClick={() => setSelectedCategory(isExpanded ? null : cat.id)}
                          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                        >
                          <img 
                            src={`https://api.iconify.design/ph:caret-${isExpanded ? 'up' : 'down'}-bold.svg?color=white`}
                            alt="" 
                            className="w-4 h-4 opacity-70" 
                          />
                        </button>
                        <button
                          onClick={() => deleteCategory(cat.id)}
                          className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-white/60 hover:text-red-400"
                        >
                          <img src="https://api.iconify.design/ph:trash-fill.svg?color=currentColor" alt="" className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-white/10 p-4 space-y-4">
                        {/* Create channel */}
                        <div className="flex gap-3">
                          <input
                            type="text"
                            value={chanName}
                            onChange={e => setChanName(e.target.value)}
                            placeholder="Название канала"
                            className="flex-1 px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-white/30 transition-colors"
                          />
                          <input
                            type="text"
                            value={chanDesc}
                            onChange={e => setChanDesc(e.target.value)}
                            placeholder="Описание"
                            className="flex-1 px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-white/30 transition-colors"
                          />
                          <button
                            onClick={handleCreateChannel}
                            disabled={!chanName.trim()}
                            className="px-4 py-2 bg-white text-black rounded-lg font-medium hover:bg-white/90 transition-colors disabled:opacity-50"
                          >
                            Создать
                          </button>
                        </div>

                        {/* Channels list */}
                        {catChannels.length > 0 && (
                          <div className="space-y-2">
                            {catChannels.map(chan => (
                              <div key={chan.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                                <div className="flex items-center gap-3">
                                  <img src="https://api.iconify.design/ph:hash-bold.svg?color=white" alt="" className="w-4 h-4 opacity-50" />
                                  <div>
                                    <p className="font-medium">{chan.name}</p>
                                    <p className="text-sm text-white/40">{chan.description}</p>
                                  </div>
                                </div>
                                <button
                                  onClick={() => deleteChannel(chan.id)}
                                  className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-white/60 hover:text-red-400"
                                >
                                  <img src="https://api.iconify.design/ph:trash-fill.svg?color=currentColor" alt="" className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {categories.length === 0 && (
                <p className="text-center text-white/40 py-8">Нет разделов</p>
              )}
            </div>
          </div>
        )}

        {/* Users tab */}
        {tab === 'users' && (
          <div className="space-y-3">
            {usersList.length === 0 ? (
              <p className="text-center text-white/40 py-8">Нет пользователей</p>
            ) : (
              usersList.map(user => {
                const userRole = roles.find(r => r.id === user.role);
                return (
                  <div key={user.steamId64} className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                    <div className="flex items-center gap-3">
                      <img
                        src={user.avatar || 'https://api.iconify.design/ph:user-fill.svg?color=white'}
                        alt=""
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{user.name}</span>
                          {userRole && (
                            <span 
                              className="px-2 py-0.5 rounded-full text-xs"
                              style={{ backgroundColor: `${userRole.color}20`, color: userRole.color }}
                            >
                              {userRole.name}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-white/40 font-mono">{user.steamId64}</p>
                      </div>
                    </div>
                    <select
                      value={user.role}
                      onChange={e => setUserRole(user.steamId64, e.target.value)}
                      disabled={user.steamId64 === currentUser?.steamId64 || user.role === 'owner'}
                      className="px-3 py-2 bg-white/10 border border-white/10 rounded-lg focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {roles.map(role => (
                        <option key={role.id} value={role.id} className="bg-[#1a1a1a]">
                          {role.name}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Roles tab */}
        {tab === 'roles' && (
          <div className="space-y-6">
            {/* Create role */}
            <div className="bg-white/5 rounded-xl p-4">
              <h3 className="font-semibold mb-4">Создать роль</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm text-white/50 block mb-1">Название</label>
                  <input
                    type="text"
                    value={roleName}
                    onChange={e => setRoleName(e.target.value)}
                    placeholder="Название"
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-white/30 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-sm text-white/50 block mb-1">Цвет</label>
                  <input
                    type="color"
                    value={roleColor}
                    onChange={e => setRoleColor(e.target.value)}
                    className="w-full h-10 rounded-lg cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-sm text-white/50 block mb-1">Иконка</label>
                  <input
                    type="text"
                    value={roleIcon}
                    onChange={e => setRoleIcon(e.target.value)}
                    placeholder="ph:user-fill"
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-white/30 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-sm text-white/50 block mb-1">Приоритет</label>
                  <input
                    type="number"
                    value={rolePriority}
                    onChange={e => setRolePriority(Number(e.target.value))}
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-white/30 transition-colors"
                  />
                </div>
              </div>
              <button
                onClick={handleCreateRole}
                disabled={!roleName.trim()}
                className="mt-4 px-6 py-2 bg-white text-black rounded-lg font-medium hover:bg-white/90 transition-colors disabled:opacity-50"
              >
                Создать роль
              </button>
            </div>

            {/* Roles list */}
            <div className="space-y-2">
              {roles.sort((a, b) => b.priority - a.priority).map(role => {
                const isDefault = ['owner', 'admin', 'moderator', 'user', 'guest'].includes(role.id);
                return (
                  <div key={role.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${role.color}20` }}
                      >
                        <img 
                          src={`https://api.iconify.design/${role.icon}.svg?color=${encodeURIComponent(role.color)}`}
                          alt="" 
                          className="w-5 h-5" 
                        />
                      </div>
                      <div>
                        <span className="font-medium" style={{ color: role.color }}>{role.name}</span>
                        <p className="text-sm text-white/40">Приоритет: {role.priority}</p>
                      </div>
                    </div>
                    {!isDefault && (
                      <button
                        onClick={() => deleteRole(role.id)}
                        className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-white/60 hover:text-red-400"
                      >
                        <img src="https://api.iconify.design/ph:trash-fill.svg?color=currentColor" alt="" className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Labels tab */}
        {tab === 'labels' && (
          <div className="space-y-6">
            {/* Create label */}
            <div className="bg-white/5 rounded-xl p-4">
              <h3 className="font-semibold mb-4">Создать метку</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm text-white/50 block mb-1">Название</label>
                  <input
                    type="text"
                    value={labelName}
                    onChange={e => setLabelName(e.target.value)}
                    placeholder="Например: Одобрено"
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-white/30 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-sm text-white/50 block mb-1">Цвет</label>
                  <input
                    type="color"
                    value={labelColor}
                    onChange={e => setLabelColor(e.target.value)}
                    className="w-full h-10 rounded-lg cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-sm text-white/50 block mb-1">Иконка</label>
                  <input
                    type="text"
                    value={labelIcon}
                    onChange={e => setLabelIcon(e.target.value)}
                    placeholder="ph:check-circle-fill"
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-white/30 transition-colors"
                  />
                </div>
              </div>
              <button
                onClick={handleCreateLabel}
                disabled={!labelName.trim()}
                className="mt-4 px-6 py-2 bg-white text-black rounded-lg font-medium hover:bg-white/90 transition-colors disabled:opacity-50"
              >
                Создать метку
              </button>
            </div>

            {/* Labels list */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {labels.map(label => (
                <div key={label.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                  <div className="flex items-center gap-2">
                    <img 
                      src={`https://api.iconify.design/${label.icon}.svg?color=${encodeURIComponent(label.color)}`}
                      alt="" 
                      className="w-5 h-5" 
                    />
                    <span style={{ color: label.color }}>{label.name}</span>
                  </div>
                  <button
                    onClick={() => deleteLabel(label.id)}
                    className="p-1.5 hover:bg-red-500/20 rounded-lg transition-colors text-white/60 hover:text-red-400"
                  >
                    <img src="https://api.iconify.design/ph:x-bold.svg?color=currentColor" alt="" className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
