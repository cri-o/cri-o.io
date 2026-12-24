---
layout: default
mermaid: true
---

{:.features}
* {:.feature} ![](assets/images/features-designed.svg) **Designed** Optimized for Kubernetes
* {:.feature} ![](assets/images/features-stable.svg) **Stable** Committed to passing Kubernetes tests
* {:.feature} ![](assets/images/features-any.svg) **Any Image, Any Registry** Pull from *any* [compliant registry](#container-images); run *any* [OCI-compliant container](#oci-compatible-runtimes)

## Try Now

* **Minikube**: Use [CRI-O](https://minikube.sigs.k8s.io/docs/reference/runtimes/#cri-o) as the container runtime
* **kubeadm**: Checkout this [kubeadm guide](https://github.com/cri-o/cri-o/blob/master/tutorials/kubeadm.md) to setup `kubeadm` to use CRI-O
* **Kubic**: Configured to use CRI-O [out of the box](https://kubic.opensuse.org/blog/2018-09-17-crio-default/) in both its `kubeadm` and `microOS` system roles

Join #crio on [Kubernetes Slack](https://slack.k8s.io/)

### Distribution Packaging

## Project Layout

CRI-O uses the same basic layout in OBS as Kubernetes project [`isv:kubernetes`](https://build.opensuse.org/project/show/isv:kubernetes),
but lives in a dedicated umbrella project called [`isv:cri-o`](https://build.opensuse.org/project/show/isv:cri-o).

This project contains a bunch of other [subprojects](https://build.opensuse.org/project/subprojects/isv:cri-o).

### Important Notice

We switched from `https://pkgs.k8s.io/addons:/cri-o` to a new subproject
`https://download.opensuse.org/repositories/isv:/cri-o` to work independently
from the pkgs.k8s.io CDN. Please switch over if you haven't already (see the examples below).

- [Stable Versions](https://github.com/cri-o/packaging?tab=readme-ov-file#stable-versions) 
- [Prereleases](https://github.com/cri-o/packaging?tab=readme-ov-file#prereleases)

All packages are based on the static binary bundles provided by the CRI-O CI.

#### Define the Kubernetes version and used CRI-O stream

```bash
KUBERNETES_VERSION=v1.32
CRIO_VERSION=v1.32
```

#### Distributions using `rpm` packages

##### Add the Kubernetes repository

```bash
cat <<EOF | tee /etc/yum.repos.d/kubernetes.repo
[kubernetes]
name=Kubernetes
baseurl=https://pkgs.k8s.io/core:/stable:/$KUBERNETES_VERSION/rpm/
enabled=1
gpgcheck=1
gpgkey=https://pkgs.k8s.io/core:/stable:/$KUBERNETES_VERSION/rpm/repodata/repomd.xml.key
EOF
```

##### Add the CRI-O repository

```bash
cat <<EOF | tee /etc/yum.repos.d/cri-o.repo
[cri-o]
name=CRI-O
baseurl=https://download.opensuse.org/repositories/isv:/cri-o:/stable:/$CRIO_VERSION/rpm/
enabled=1
gpgcheck=1
gpgkey=https://download.opensuse.org/repositories/isv:/cri-o:/stable:/$CRIO_VERSION/rpm/repodata/repomd.xml.key
EOF
```

##### Install package dependencies from the official repositories

```bash
dnf install -y container-selinux
```

##### Install the packages

```bash
dnf install -y cri-o kubelet kubeadm kubectl
```

##### Start CRI-O

```bash
systemctl start crio.service
```

##### Bootstrap a cluster

```bash
swapoff -a
modprobe br_netfilter
sysctl -w net.ipv4.ip_forward=1

kubeadm init
```

#### Distributions using `deb` packages

##### Install the dependencies for adding repositories

```bash
apt-get update
apt-get install -y software-properties-common curl
```

##### Add the Kubernetes repository

```bash
curl -fsSL https://pkgs.k8s.io/core:/stable:/$KUBERNETES_VERSION/deb/Release.key |
    gpg --dearmor -o /etc/apt/keyrings/kubernetes-apt-keyring.gpg

echo "deb [signed-by=/etc/apt/keyrings/kubernetes-apt-keyring.gpg] https://pkgs.k8s.io/core:/stable:/$KUBERNETES_VERSION/deb/ /" |
    tee /etc/apt/sources.list.d/kubernetes.list
```

##### Add the CRI-O repository

```bash
curl -fsSL https://download.opensuse.org/repositories/isv:/cri-o:/stable:/$CRIO_VERSION/deb/Release.key |
    gpg --dearmor -o /etc/apt/keyrings/cri-o-apt-keyring.gpg

echo "deb [signed-by=/etc/apt/keyrings/cri-o-apt-keyring.gpg] https://download.opensuse.org/repositories/isv:/cri-o:/stable:/$CRIO_VERSION/deb/ /" |
    tee /etc/apt/sources.list.d/cri-o.list
```

##### Install the packages

```bash
apt-get update
apt-get install -y cri-o kubelet kubeadm kubectl
```

##### Start CRI-O

```bash
systemctl start crio.service
```

##### Bootstrap a cluster

```bash
swapoff -a
modprobe br_netfilter
sysctl -w net.ipv4.ip_forward=1

kubeadm init
```

#### `Fedora`
Alternatively, the packages are available in the Fedora packaging system.
As of Fedora 40 and later, CRI-O now only packages one version per version of fedora.
These correspond to the version of the kubernetes, cri-tools, and golang packages.

```shell
dnf install cri-o
```

For more information on installation, visit our [install guide](https://github.com/cri-o/cri-o/blob/master/install.md).

### CRI-O Running Kubernetes Pods

<script type="text/javascript" src="https://asciinema.org/a/124131.js" id="asciicast-124131" async></script>

## What is CRI-O?

CRI-O is an implementation of the Kubernetes CRI (Container Runtime Interface) to enable using
OCI (Open Container Initiative) compatible runtimes.
It is a lightweight alternative to using Docker as the runtime for kubernetes.
It allows Kubernetes to use any OCI-compliant
runtime as the container runtime for running pods. Today it supports runc and Kata Containers
as the container runtimes but any OCI-conformant runtime can be plugged in principle.

CRI-O supports OCI container images and can pull from any container registry.
It is a lightweight alternative to using Docker, Moby or rkt as the runtime for Kubernetes.

## Contributors

{:.contributors}
* {:.contributor} Red Hat
* {:.contributor} Intel
* {:.contributor} SUSE
* {:.contributor} Hyper
* {:.contributor} IBM

CRI-O is developed by maintainers and contributors from these companies and others.
It is a community-driven, open source project. Feedback, users, and of course, contributors, are always welcome via the [cri-o/cri-o](https://github.com/cri-o/cri-o) GitHub project.

## Architecture

![CRI-O architecture](assets/images/architecture.png)

The architectural components are as follows:

- Kubernetes contacts the kubelet to launch a pod.
  - Pods are a kubernetes concept consisting of one or more containers sharing the same IPC, NET and PID `namespaces` and living in the same cgroup.
- The kubelet forwards the request to the CRI-O daemon VIA kubernetes CRI (Container runtime interface) to launch the new POD.
- CRI-O uses the `containers/image` library to pull the image from a container registry.
- The downloaded image is unpacked into the container's root filesystems, stored in COW file systems, using containers/storage library.
- After the rootfs has been created for the container, CRI-O generates an OCI runtime specification json file describing how to run the container using the OCI Generate tools.
- CRI-O then launches an OCI Compatible Runtime using the specification to run the container proceses. The default OCI Runtime is runc.
- Each container is monitored by a separate `conmon` process. The conmon process holds the `pty` of the PID1 of the container process.  It handles logging for the container and records the exit code for the container process.
- Networking for the pod is setup through use of [CNI](https://github.com/containernetworking/cni), so any CNI plugin can be used with CRI-O.

### Architecture in depth

These diagrams describe the architecture in CRI-O
[main at `eeb163d3207e`](https://github.com/cri-o/cri-o/tree/eeb163d3207ec3cf7be68c8b5ca6f2b73965a56a).
The diagrams distinguish the **CRI v1 API boundary** from the **CRI-O process
boundary**. CRI connects the kubelet to CRI-O's RuntimeService and ImageService.
Monitor, runtime, networking and telemetry interfaces are separate from CRI.
External components are shown only at their integration points; their internal
architecture is outside this page's scope. Optional paths depend on configuration.

#### Services and host integration

```mermaid
flowchart LR
    accTitle: CRI-O services and host integration
    accDescr: Kubelet crosses the CRI v1 API boundary to call RuntimeService and ImageService inside the CRI-O process. Streaming and external integrations use separate interfaces. An optional CRI-O child process performs image pulls.
    Kubelet["Kubelet / CRI clients"]
    Admin["Operators"]

    subgraph Daemon["CRI-O process boundary"]
        subgraph CRI["CRI v1 API boundary"]
            RuntimeAPI["RuntimeService"]
            ImageAPI["ImageService"]
        end
        Lifecycle["Sandbox and container lifecycle<br/>OCI spec, namespaces, security, state"]
        Images["Image service<br/>go.podman.io/image/v5"]
        Storage["Storage service<br/>go.podman.io/storage"]
        Network["Network integration<br/>ocicni"]
        Dispatch["Runtime handler dispatch<br/>internal/oci.Runtime"]
        Streaming["Exec / attach / port-forward<br/>streaming server"]
        NRI["NRI adaptation"]
        Telemetry["Metrics endpoint / tracing"]
        Host["Config / HTTP status API<br/>cgroups / service notifications"]
    end

    PullWorker["crio-pull-image child<br/>optional separate pull cgroup"]
    Registry["Image registries"]
    Disk["Host image layers, rootfs<br/>and persisted container state"]
    CNI["CNI plugin executables<br/>pod network setup / teardown"]
    Plugins["NRI plugin processes"]
    Prometheus["Prometheus"]
    Collector["OpenTelemetry collector"]
    Systemd["systemd / host cgroup filesystem"]

    Kubelet <-->|"CRI v1 / gRPC / Unix socket"| RuntimeAPI
    Kubelet <-->|"CRI v1 / gRPC / Unix socket"| ImageAPI
    Kubelet <-->|"Streaming I/O — separate from CRI RPC"| Streaming
    Admin -->|"TOML config / SIGHUP / HTTP status"| Host
    RuntimeAPI --> Lifecycle
    ImageAPI --> Images
    Lifecycle --> Storage
    Lifecycle --> Network
    Lifecycle -->|"Runtime calls"| Dispatch
    Lifecycle <--> NRI
    NRI <-->|"Events, adjustments, resource updates"| Plugins
    Images -->|"In-process image pull"| Registry
    Images -.->|"Optional re-exec"| PullWorker
    PullWorker -->|"Pull images"| Registry
    PullWorker -->|"Store image layers"| Disk
    Images -->|"Store downloaded layers"| Storage
    Storage --> Disk
    Lifecycle -->|"Persist state"| Disk
    Network -->|"Invoke via CNI"| CNI
    Streaming --> Dispatch
    Prometheus -->|"Scrape metrics, if enabled"| Telemetry
    Telemetry -->|"Export OTLP traces, if enabled"| Collector
    Host -->|"Cgroup management; readiness / watchdog with systemd"| Systemd

    style Daemon fill:#f5f9ff,stroke:#345a80,stroke-width:2px
    style CRI fill:#e8f4ed,stroke:#237a45,stroke-width:2px
```

The two CRI services share a gRPC server. The HTTP status API shares its Unix
socket through `cmux`, but is not a CRI service. CRI Exec, Attach and PortForward
RPCs return URLs for separate streaming connections; the diagram shows the CRI-O
streaming-server path. Supported `pod` handlers can instead return conmon-rs URLs.

Image and storage services use linked libraries. When `separate_pull_cgroup` is
configured, CRI-O runs image pulling in a `crio-pull-image` child process. The
diagram shows host-managed image pulling; runtime-managed images use a different
path selected by `runtime_pull_image`. CRI-O does not provide an image-push API.

#### Runtime dispatch and execution

The kubelet sends the handler name from Kubernetes RuntimeClass; an empty name
selects CRI-O's configured default. The handler's `runtime_type` selects one of
three implementations, and `runtime_path` identifies the runtime executable:

```mermaid
flowchart TB
    accTitle: CRI boundary and CRI-O runtime backends
    accDescr: Kubelet calls the CRI RuntimeService inside CRI-O. Runtime dispatch selects the OCI, pod or VM backend. External conmon, conmon-rs, OCI executables and shim-v2 endpoints use interfaces distinct from CRI; their internals are not shown.
    Kubelet["Kubelet / CRI client"]

    subgraph Daemon["CRI-O process boundary"]
        subgraph CRI["CRI v1 API boundary"]
            RuntimeAPI["RuntimeService"]
        end
        Lifecycle["Sandbox / container lifecycle"]
        Dispatch["Runtime handler dispatch<br/>internal/oci.Runtime"]
        OCI["runtime_type = oci<br/>runtimeOCI — runtime_oci.go"]
        Pod["runtime_type = pod<br/>runtimePod — runtime_pod.go"]
        VM["runtime_type = vm<br/>runtimeVM — runtime_vm.go"]
        RuntimeAPI --> Lifecycle
        Lifecycle --> Dispatch
        Dispatch --> OCI
        Dispatch --> Pod
        Dispatch --> VM
        Pod -.->|"Reuse runtimeOCI methods"| OCI
    end

    subgraph External["Outside CRI-O"]
        Conmon["conmon<br/>per-container monitor"]
        ConmonRS["conmon-rs<br/>per-pod server"]
        Runtime["OCI runtime executable<br/>runc / crun"]
        Shim["Shim-v2 runtime endpoint<br/>implementation not shown"]
    end

    Kubelet <-->|"CRI v1 / gRPC / Unix socket"| RuntimeAPI
    OCI -->|"Spawn for create / ExecSync"| Conmon
    Conmon -->|"OCI executable invocation"| Runtime
    OCI -->|"Direct OCI CLI: start, state, kill, delete, ..."| Runtime
    Pod <-->|"Cap'n Proto RPC / Unix socket"| ConmonRS
    ConmonRS -->|"OCI executable invocation"| Runtime
    VM -->|"Invoke shim start command"| Shim
    VM <-->|"Task v2 API / ttrpc / Unix socket"| Shim

    style Daemon fill:#f5f9ff,stroke:#345a80,stroke-width:2px
    style CRI fill:#e8f4ed,stroke:#237a45,stroke-width:2px
    style External fill:#fafafa,stroke:#666,stroke-dasharray:5 5
```

- **`oci`** uses conmon for container creation, synchronous exec, I/O and exit
  monitoring. CRI-O also invokes the OCI executable directly for lifecycle operations;
  requests do not all pass through conmon.
- **`pod`** shares a conmon-rs server and client across a pod. It delegates monitor
  operations over Cap'n Proto RPC and reuses `runtimeOCI` for other lifecycle
  operations. When configured and supported by conmon-rs, streaming can be delegated
  to that server too.
- **`vm`** starts or reconnects to a shim-v2 endpoint and calls its Task API directly,
  without conmon or conmon-rs. CRI-O handles container I/O through FIFOs and waits for
  task exits through the shim. The diagram ends at that external Task API; CRI-O
  connects to it directly without a containerd daemon.

The CRI API ends at the RuntimeService handler; backend calls use OCI command-line,
Cap'n Proto or ttrpc interfaces, as labeled. ImageService is shown in the services
diagram above and is not part of runtime dispatch.

Implementation references: [CRI registration and socket multiplexing][architecture-api],
[server setup][architecture-server], [image pulling][architecture-images],
[storage][architecture-storage], [networking][architecture-network],
[NRI][architecture-nri], [metrics][architecture-metrics], [tracing][architecture-tracing],
[runtime selection][architecture-dispatch], [OCI backend][architecture-oci],
[pod backend][architecture-pod], and [VM backend][architecture-vm].

[architecture-server]: https://github.com/cri-o/cri-o/blob/eeb163d3207ec3cf7be68c8b5ca6f2b73965a56a/server/server.go
[architecture-dispatch]: https://github.com/cri-o/cri-o/blob/eeb163d3207ec3cf7be68c8b5ca6f2b73965a56a/internal/oci/oci.go
[architecture-oci]: https://github.com/cri-o/cri-o/blob/eeb163d3207ec3cf7be68c8b5ca6f2b73965a56a/internal/oci/runtime_oci.go
[architecture-pod]: https://github.com/cri-o/cri-o/blob/eeb163d3207ec3cf7be68c8b5ca6f2b73965a56a/internal/oci/runtime_pod.go
[architecture-vm]: https://github.com/cri-o/cri-o/blob/eeb163d3207ec3cf7be68c8b5ca6f2b73965a56a/internal/oci/runtime_vm.go
[architecture-api]: https://github.com/cri-o/cri-o/blob/eeb163d3207ec3cf7be68c8b5ca6f2b73965a56a/cmd/crio/main.go
[architecture-images]: https://github.com/cri-o/cri-o/blob/eeb163d3207ec3cf7be68c8b5ca6f2b73965a56a/internal/storage/image.go
[architecture-storage]: https://github.com/cri-o/cri-o/blob/eeb163d3207ec3cf7be68c8b5ca6f2b73965a56a/internal/storage/runtime.go
[architecture-network]: https://github.com/cri-o/cri-o/blob/eeb163d3207ec3cf7be68c8b5ca6f2b73965a56a/server/sandbox_network.go
[architecture-nri]: https://github.com/cri-o/cri-o/blob/eeb163d3207ec3cf7be68c8b5ca6f2b73965a56a/server/nri-api.go
[architecture-metrics]: https://github.com/cri-o/cri-o/blob/eeb163d3207ec3cf7be68c8b5ca6f2b73965a56a/server/metrics/metrics.go
[architecture-tracing]: https://github.com/cri-o/cri-o/blob/eeb163d3207ec3cf7be68c8b5ca6f2b73965a56a/internal/opentelemetry/tracing_config.go

## Components

CRI-O is made up of several components that are found in different GitHub repositories.

* [OCI compatible runtime](https://github.com/opencontainers/runtime-tools)
* [containers/storage](https://github.com/containers/storage)
* [containers/image](https://github.com/containers/image)
* [networking (CNI)](https://github.com/containernetworking/cni)
* [container monitoring (conmon)](https://github.com/containers/conmon)
* security is provided by several core Linux capabilities

### OCI compatible runtimes

CRI-O supports any [OCI compatible runtime](https://github.com/opencontainers/runtime-tools).
We test with runc and Clear Containers today.

### Storage

The [containers/storage](https://github.com/containers/storage) library is used for managing layers
and creating root file-systems for the containers in a pod: `Overlayfs`, `devicemapper`, `AUFS` and `btrfs`
are implemented, with `Overlayfs` as the default driver.

Support for network based file system images (NFS, GlusterFS, CephFS) is on the development roadmap.

### Container images

The [containers/image](https://github.com/containers/image) library is used for pulling images from registries.
Currently, it supports Docker [schema 2/version 1](https://docs.docker.com/registry/spec/manifest-v2-1/)
as well as [schema 2/version 2](https://docs.docker.com/registry/spec/manifest-v2-2/).
It also passes all Docker and Kubernetes tests.

### Networking
The Container Network Interface [CNI](https://github.com/containernetworking/cni) is used for setting up networking for the pods.
Various CNI plugins such as Flannel, Weave and OpenShift-SDN have been tested with CRI-O and are working as expected.

### Monitoring

[conmon](https://github.com/containers/conmon) is a utility within CRI-O that is used to
monitor the containers, handle logging from the container process, serve attach clients and detects Out Of Memory (OOM)
situations.

### Security

Container security separation policies are provided by a series of tools including SELinux, Capabilities, seccomp,
and other security separation policies as specified in the OCI Specification.

### Contribute

You can find us at:

- [GitHub](https://github.com/cri-o/cri-o)
- Slack: [Kubernetes](https://slack.k8s.io/) #crio

<a class="twitter-timeline"  href="https://twitter.com/hashtag/%22cri-o%22" data-widget-id="862337196434632704">#"cri-o" Tweets</a>
<script>!function(d,s,id){var js,fjs=d.getElementsByTagName(s)[0],p=/^http:/.test(d.location)?'http':'https';if(!d.getElementById(id)){js=d.createElement(s);js.id=id;js.src=p+"://platform.twitter.com/widgets.js";fjs.parentNode.insertBefore(js,fjs);}}(document,"script","twitter-wjs");</script>
